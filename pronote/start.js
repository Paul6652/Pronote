const { spawn } = require('child_process');

console.log('🚀 Démarrage de Pronote...\n');

const server = spawn('node', ['server/server.js'], {
  stdio: 'inherit',
  shell: true
});

setTimeout(() => {
  const client = spawn('npm', ['run', 'client'], {
    stdio: 'inherit',
    shell: true
  });

  client.on('error', (error) => {
    console.error('Erreur frontend:', error);
  });
}, 2000);

server.on('error', (error) => {
  console.error('Erreur backend:', error);
});

process.on('SIGINT', () => {
  console.log('\n👋 Arrêt de Pronote...');
  process.exit(0);
});
