import app from './app';
import { config } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';

async function startServer() {
  try {
    await connectDatabase();

    const server = app.listen(config.port, () => {
      console.log(`
╔════════════════════════════════════════╗
║   Library Hub API Server               ║
║   Environment: ${config.nodeEnv.padEnd(24)}║
║   Port: ${String(config.port).padEnd(32)}║
║   Status: Running ✅                   ║
╚════════════════════════════════════════╝
      `);
    });

    const gracefulShutdown = async () => {
      console.log('\n🔄 Shutting down gracefully...');
      server.close(async () => {
        await disconnectDatabase();
        console.log('👋 Server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
