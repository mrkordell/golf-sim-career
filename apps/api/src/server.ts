import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import Fastify from 'fastify';
import { mkdir, stat } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';

import {
  advanceRoundClock,
  appendPlayerHoleScore,
  createImportRecord,
  createPlayer,
  getBootstrapData,
  getCurrentEvent,
  getEventBriefing,
  getEventDetail,
  getPlayer,
  getPlayerCareerStatus,
  getRecentScoringHistory,
  initializeDatabase,
  listCurrentStandings,
  listImports,
  listSeasonEventResults,
  PlayerAlreadyExistsError,
  PlayerNotFoundError,
  processImportRecord,
  RoundAlreadyInProgressError,
  startEventRound,
  submitPlayerRound,
  updatePlayer,
} from '@golf-sim/db';
import {
  advanceClockInputSchema,
  createImportSchema,
  createPlayerInputSchema,
  holeSubmissionSchema,
  roundSubmissionSchema,
  updatePlayerInputSchema,
} from '@golf-sim/shared';

const uploadsDirectory = path.resolve(process.cwd(), '../../storage/imports');

function getMultipartFieldValue(field: unknown) {
  if (!field || Array.isArray(field) || typeof field !== 'object' || !('value' in field)) {
    return undefined;
  }

  return typeof field.value === 'string' ? field.value : undefined;
}

export function createServer() {
  const app = Fastify({ logger: true });

  app.register(cors, {
    origin: true,
  });

  app.register(multipart);

  app.addHook('onReady', async () => {
    await mkdir(uploadsDirectory, { recursive: true });
    await initializeDatabase();
  });

  app.get('/health', async () => {
    return { ok: true };
  });

  app.get('/api/bootstrap', async () => {
    return getBootstrapData();
  });

  app.get('/api/events/current', async () => {
    return getCurrentEvent();
  });

  app.get('/api/standings/current', async () => {
    return listCurrentStandings();
  });

  app.get('/api/career-status', async () => {
    return getPlayerCareerStatus();
  });

  app.get('/api/results', async () => {
    return listSeasonEventResults();
  });

  app.get('/api/imports', async () => {
    return listImports();
  });

  app.post('/api/imports', async (request, reply) => {
    try {
      const file = await request.file();

      if (!file) {
        throw new Error('Import upload is required.');
      }

      const baseName = path.basename(file.filename);
      const storedName = `${Date.now()}-${baseName}`;
      const storedPath = path.join(uploadsDirectory, storedName);

      await pipeline(file.file, createWriteStream(storedPath));
      const savedFile = await stat(storedPath);

      const notesField = getMultipartFieldValue(file.fields.notes);
      const sourceValue = getMultipartFieldValue(file.fields.source);
      const notesValue = notesField && notesField.trim().length > 0 ? notesField : undefined;
      const input = createImportSchema.parse({
        source: sourceValue,
        fileName: baseName,
        storedPath,
        mimeType: file.mimetype,
        fileSize: savedFile.size,
        notes: notesValue,
      });

      return createImportRecord(input);
    } catch (error) {
      reply.code(400);

      return {
        message: error instanceof Error ? error.message : 'Import creation failed',
      };
    }
  });

  app.post('/api/imports/:importId/process', async (request, reply) => {
    try {
      return processImportRecord((request.params as { importId: string }).importId);
    } catch (error) {
      reply.code(400);

      return {
        message: error instanceof Error ? error.message : 'Import processing failed',
      };
    }
  });

  app.get('/api/player', async (_request, reply) => {
    const player = await getPlayer();

    if (!player) {
      reply.code(404);
      return { code: 'PLAYER_NOT_FOUND' };
    }

    return player;
  });

  app.post('/api/player', async (request, reply) => {
    try {
      const input = createPlayerInputSchema.parse(request.body);
      const player = await createPlayer(input);
      reply.code(201);
      return player;
    } catch (error) {
      if (error instanceof PlayerAlreadyExistsError) {
        reply.code(409);
        return { code: 'PLAYER_EXISTS' };
      }

      reply.code(400);
      return {
        message: error instanceof Error ? error.message : 'Player creation failed',
      };
    }
  });

  app.patch('/api/player', async (request, reply) => {
    try {
      const existing = await getPlayer();

      if (!existing) {
        reply.code(404);
        return { code: 'PLAYER_NOT_FOUND' };
      }

      const input = updatePlayerInputSchema.parse(request.body);
      return await updatePlayer(existing.id, input);
    } catch (error) {
      if (error instanceof PlayerNotFoundError) {
        reply.code(404);
        return { code: 'PLAYER_NOT_FOUND' };
      }

      reply.code(400);
      return {
        message: error instanceof Error ? error.message : 'Player update failed',
      };
    }
  });

  app.get('/api/player/scoring-history', async (_request, reply) => {
    const player = await getPlayer();

    if (!player) {
      reply.code(404);
      return { code: 'PLAYER_NOT_FOUND' };
    }

    const entries = await getRecentScoringHistory(player.id, 20);
    return { entries };
  });

  app.get('/api/events/:eventId', async (request, reply) => {
    try {
      return getEventDetail((request.params as { eventId: string }).eventId);
    } catch (error) {
      reply.code(404);

      return {
        message: error instanceof Error ? error.message : 'Event not found',
      };
    }
  });

  app.get('/api/events/:eventId/briefing', async (request, reply) => {
    try {
      return await getEventBriefing((request.params as { eventId: string }).eventId);
    } catch (error) {
      reply.code(404);

      return {
        message: error instanceof Error ? error.message : 'Briefing not available',
      };
    }
  });

  app.post('/api/events/:eventId/rounds/:roundNumber/start', async (request, reply) => {
    try {
      const { eventId, roundNumber } = request.params as {
        eventId: string;
        roundNumber: string;
      };
      const rn = Number.parseInt(roundNumber, 10);
      if (!Number.isInteger(rn) || rn < 1 || rn > 4) {
        reply.code(400);
        return { message: 'roundNumber must be 1..4' };
      }
      await startEventRound(eventId, rn);
      return await getEventDetail(eventId);
    } catch (error) {
      reply.code(400);
      return { message: error instanceof Error ? error.message : 'Round start failed' };
    }
  });

  app.post(
    '/api/events/:eventId/rounds/:roundNumber/advance-clock',
    async (request, reply) => {
      try {
        const { eventId, roundNumber } = request.params as {
          eventId: string;
          roundNumber: string;
        };
        const rn = Number.parseInt(roundNumber, 10);
        if (!Number.isInteger(rn) || rn < 1 || rn > 4) {
          reply.code(400);
          return { message: 'roundNumber must be 1..4' };
        }
        const body = advanceClockInputSchema.parse(request.body ?? {});
        return await advanceRoundClock(eventId, rn, body.toWallClock);
      } catch (error) {
        if (error instanceof RoundAlreadyInProgressError) {
          reply.code(409);
          return { code: 'ROUND_IN_PROGRESS', message: error.message };
        }
        reply.code(400);
        return {
          message:
            error instanceof Error ? error.message : 'Advance clock failed',
        };
      }
    },
  );

  app.post('/api/events/:eventId/rounds/:roundNumber/holes', async (request, reply) => {
    try {
      const { eventId, roundNumber } = request.params as {
        eventId: string;
        roundNumber: string;
      };
      const rn = Number.parseInt(roundNumber, 10);
      if (!Number.isInteger(rn) || rn < 1 || rn > 4) {
        reply.code(400);
        return { message: 'roundNumber must be 1..4' };
      }
      const body = holeSubmissionSchema.parse(request.body);
      await startEventRound(eventId, rn);
      return await appendPlayerHoleScore({
        eventId,
        roundNumber: rn,
        holeIndex: body.holeIndex,
        strokes: body.strokes,
      });
    } catch (error) {
      if (error instanceof PlayerNotFoundError) {
        reply.code(404);
        return { code: 'PLAYER_NOT_FOUND' };
      }
      reply.code(400);
      return {
        message: error instanceof Error ? error.message : 'Hole submission failed',
      };
    }
  });

  app.post('/api/events/:eventId/rounds', async (request, reply) => {
    try {
      const eventId = (request.params as { eventId: string }).eventId;
      const submission = roundSubmissionSchema.parse(request.body);

      return await submitPlayerRound(eventId, submission);
    } catch (error) {
      if (error instanceof PlayerNotFoundError) {
        reply.code(404);
        return { code: 'PLAYER_NOT_FOUND' };
      }

      reply.code(400);

      return {
        message: error instanceof Error ? error.message : 'Round submission failed',
      };
    }
  });

  return app;
}
