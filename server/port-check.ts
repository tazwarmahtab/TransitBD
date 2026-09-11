
import { createServer } from 'net';

export async function isPortTaken(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer()
      .once('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
          resolve(false); // Port is in use
        } else {
          console.error('Port check error:', err);
          resolve(false); // Assume port is unavailable on error
        }
      })
      .once('listening', () => {
        // Close the server immediately once we know the port is available
        server.close(() => {
          resolve(true); // Port is available
        });
      })
      .listen(port, '0.0.0.0');
    
    // Set a timeout to prevent hanging if something unexpected happens
    setTimeout(() => {
      try {
        server.close();
        resolve(false); // Assume port is unavailable on timeout
      } catch (e) {
        // Server might already be closed
      }
    }, 1000);
  });
}
