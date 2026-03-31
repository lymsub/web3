import { SkillServer } from './server.js';

const server = new SkillServer();
server.start();

process.on('SIGINT', () => {
  console.log('\n👋 正在停止Skill服务器...');
  process.exit(0);
});
