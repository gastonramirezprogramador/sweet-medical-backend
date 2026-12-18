const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const readme = fs.readFileSync(path.join(rootDir, 'README.md'), 'utf8');

describe('Project Consistency & Documentation', () => {

	test('documents install, start, dev, and test commands that match package scripts', () => {
		expect(packageJson.scripts.start).toBe('node src/server.js');
		expect(packageJson.scripts.dev).toBe('node --watch-path=src src/server.js');
		expect(packageJson.scripts.test).toBe('jest --runInBand --detectOpenHandles');

		expect(readme).toMatch(/npm install/);
		expect(readme).toMatch(/npm start/);
		expect(readme).toMatch(/npm run dev/);
		expect(readme).toMatch(/npm test/);
	});

	test('keeps the runtime baseline executable without extra declared services', () => {
		const deps = Object.keys(packageJson.dependencies || {}).sort();
		const expectedDeps = ['cors', 'dotenv', 'express', 'zod', 'morgan',
			'winston', 'mongoose', 'bcrypt', '@faker-js/faker', 'swagger-jsdoc', 'swagger-ui-express', 'jsonwebtoken', 'resend'].sort();

		expect(deps).toEqual(expectedDeps);

		expect(fs.existsSync(path.join(rootDir, 'src', 'server.js'))).toBe(true);
		expect(fs.existsSync(path.join(rootDir, 'src', 'app.js'))).toBe(true);
	});

	test('documents the required git flow branches and merge target guidance', () => {
		const gitFlowPath = path.join(rootDir, 'docs', 'git-flow.md');

		expect(fs.existsSync(gitFlowPath)).toBe(true);

		const gitFlowDoc = fs.readFileSync(gitFlowPath, 'utf8');

		expect(readme).toMatch(/docs\/git-flow\.md/);
		expect(gitFlowDoc).toMatch(/`main`/);
		expect(gitFlowDoc).toMatch(/`develop`/);
		expect(gitFlowDoc).toMatch(/feature\//);
		expect(gitFlowDoc).toMatch(/release\//);
		expect(gitFlowDoc).toMatch(/hotfix\//);
		expect(gitFlowDoc).toMatch(/PR hacia `develop`/);
	});

});