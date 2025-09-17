/* eslint-disable prettier/prettier */
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway()
export class ReviewsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log('Client connected', client.id);
  }
  handleDisconnect(client: Socket) {
    console.log('Client disconnected:', client.id);
  }
  @SubscribeMessage('joinRestaurantRoom')
  handleJoinRoom(client: Socket, restaurantId: string) {
    client.join(`restaurant_${restaurantId}`);
  }

  notifyNewReview(restaurantId: string, review: any) {
    this.server.to(`restaurant_${restaurantId}`).emit('newReview', review);
  }
}
