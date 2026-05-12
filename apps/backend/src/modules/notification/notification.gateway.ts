import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

/**
 * Notification Gateway — T-069
 * Real-time in-app notification delivery via Socket.IO.
 * Clients authenticate by passing a Bearer token in the socket handshake auth object:
 *   { auth: { token: '<access_token>' } }
 *
 * Each authenticated user joins a private room keyed by their user_id so the
 * server can push notifications to a specific user with:
 *   server.to(userId).emit('notification', payload)
 */
@WebSocketGateway({
  namespace: '/notifications',
  cors: { origin: '*' },
})
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationGateway.name);

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.split(' ')[1];

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      const userId: string = payload.sub;

      // Join user's private room
      client.join(userId);
      client.data.userId = userId;

      this.logger.log(`Client connected: ${client.id} (user: ${userId})`);
    } catch {
      this.logger.warn(`Unauthorized socket connection attempt: ${client.id}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  /** Mark a notification as read — client emits 'mark_read' with { notificationId }. */
  @SubscribeMessage('mark_read')
  handleMarkRead(
    @MessageBody() data: { notificationId: string },
    @ConnectedSocket() client: Socket,
  ) {
    // Actual DB update is done via HTTP PATCH endpoint.
    // This event just acknowledges receipt and can be used for optimistic UI.
    this.logger.debug(
      `mark_read: ${data.notificationId} by user ${client.data.userId}`,
    );
    return { event: 'mark_read_ack', data };
  }

  /**
   * Push a notification to a specific user's room.
   * Called internally from NotificationService.
   */
  pushToUser(userId: string, payload: Record<string, unknown>) {
    this.server.to(userId).emit('notification', payload);
  }
}
