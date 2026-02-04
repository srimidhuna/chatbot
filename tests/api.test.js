/**
 * API Integration Tests
 */

const request = require('supertest');

// Mock dependencies before requiring app
jest.mock('../server/utils/logger', () => ({
    logger: {
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn()
    }
}));

const app = require('../server/index');

describe('API Endpoints', () => {
    describe('GET /health', () => {
        it('should return health status', async () => {
            const response = await request(app)
                .get('/health')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body).toHaveProperty('status', 'healthy');
            expect(response.body).toHaveProperty('timestamp');
            expect(response.body).toHaveProperty('uptime');
        });
    });

    describe('GET /api', () => {
        it('should return API info', async () => {
            const response = await request(app)
                .get('/api')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body).toHaveProperty('name', 'AI Workforce Assistant API');
            expect(response.body).toHaveProperty('version', '1.0.0');
            expect(response.body).toHaveProperty('endpoints');
        });
    });

    describe('GET /api/modes', () => {
        it('should return available modes', async () => {
            const response = await request(app)
                .get('/api/modes')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body).toHaveProperty('modes');
            expect(Array.isArray(response.body.modes)).toBe(true);
            expect(response.body.modes.length).toBe(3);

            const modeIds = response.body.modes.map(m => m.id);
            expect(modeIds).toContain('general');
            expect(modeIds).toContain('academic');
            expect(modeIds).toContain('travel');
        });
    });

    describe('POST /api/chat', () => {
        it('should process chat message', async () => {
            const response = await request(app)
                .post('/api/chat')
                .send({
                    message: 'Hello, test message',
                    mode: 'general'
                })
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body).toHaveProperty('success', true);
            expect(response.body).toHaveProperty('sessionId');
            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toHaveProperty('role', 'assistant');
            expect(response.body.message).toHaveProperty('content');
        });

        it('should return error for empty message', async () => {
            const response = await request(app)
                .post('/api/chat')
                .send({
                    message: '',
                    mode: 'general'
                })
                .expect('Content-Type', /json/)
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });

        it('should return error for missing message', async () => {
            const response = await request(app)
                .post('/api/chat')
                .send({
                    mode: 'general'
                })
                .expect('Content-Type', /json/)
                .expect(400);

            expect(response.body).toHaveProperty('error');
        });
    });

    describe('GET /api/chat/history', () => {
        it('should return chat sessions', async () => {
            const response = await request(app)
                .get('/api/chat/history')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body).toHaveProperty('sessions');
            expect(Array.isArray(response.body.sessions)).toBe(true);
        });
    });

    describe('DELETE /api/chat/history', () => {
        it('should clear chat history', async () => {
            const response = await request(app)
                .delete('/api/chat/history')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body).toHaveProperty('success', true);
        });
    });

    describe('GET /api/uploads', () => {
        it('should return uploaded files list', async () => {
            const response = await request(app)
                .get('/api/uploads')
                .expect('Content-Type', /json/)
                .expect(200);

            expect(response.body).toHaveProperty('files');
            expect(response.body).toHaveProperty('count');
            expect(Array.isArray(response.body.files)).toBe(true);
        });
    });

    describe('DELETE /api/uploads/:fileId', () => {
        it('should return 404 for non-existent file', async () => {
            const response = await request(app)
                .delete('/api/uploads/non-existent-file-id')
                .expect('Content-Type', /json/)
                .expect(404);

            expect(response.body).toHaveProperty('error', 'File not found');
        });
    });

    describe('Frontend serving', () => {
        it('should serve index.html for root path', async () => {
            const response = await request(app)
                .get('/')
                .expect('Content-Type', /html/)
                .expect(200);

            expect(response.text).toContain('<!DOCTYPE html>');
        });
    });
});
