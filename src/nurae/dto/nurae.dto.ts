import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RunFlowRequest } from '../types/nurae.types';

export class RunTestFlowDto implements RunFlowRequest {
  @ApiPropertyOptional({
    description: 'Reset remote server state before sending messages',
    example: true,
    default: true,
  })
  resetBeforeStart?: boolean;

  @ApiPropertyOptional({
    description: 'Wait time to collect websocket responses after sends (ms)',
    example: 10000,
    default: 10000,
  })
  settleMs?: number;
}

export class RunFlowRequestDto extends RunTestFlowDto {
  @ApiPropertyOptional({
    description: 'Number of websocket messages to send',
    example: 30,
    default: 30,
  })
  totalMessages?: number;
}

export class ServerMessageDto {
  @ApiProperty({ example: 'ping 1' })
  echo_message!: string;

  @ApiProperty({ example: 1 })
  counter!: number;

  @ApiProperty({ example: 1711900000000 })
  ts!: number;
}

export class RunFlowResponseDto {
  @ApiProperty({ example: 3 })
  websocketResponseCount!: number;

  @ApiProperty({ example: 10 })
  apiMessageCount!: number;

  @ApiProperty({ example: true })
  isWebsocketResponseMonotonic!: boolean;

  @ApiProperty({ example: true })
  isApiResponseMonotonic!: boolean;

  @ApiProperty({ type: ServerMessageDto, isArray: true })
  websocketResponses!: ServerMessageDto[];

  @ApiProperty({ type: ServerMessageDto, isArray: true })
  apiMessages!: ServerMessageDto[];
}

export class TestFlowResponseDto {
  @ApiProperty({ example: true })
  passed!: boolean;

  @ApiProperty({ type: RunFlowResponseDto })
  details!: RunFlowResponseDto;
}

export class ResetResponseDto {
  @ApiProperty({ type: ServerMessageDto, isArray: true })
  messages!: ServerMessageDto[];
}
