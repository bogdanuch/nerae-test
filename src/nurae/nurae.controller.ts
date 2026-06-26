import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  ResetResponseDto,
  RunFlowRequestDto,
  RunFlowResponseDto,
  RunTestFlowDto,
  TestFlowResponseDto,
} from './dto/nurae.dto';
import { NuraeService } from './nurae.service';
import { RunFlowResponse, TestFlowResponse } from './types/nurae.types';

@ApiTags('nurae')
@Controller('nurae')
export class NuraeController {
  constructor(private readonly nuraeService: NuraeService) {}

  @Post('run')
  @ApiOperation({
    summary: 'Run configurable flow: optional reset, send websocket messages',
  })
  @ApiBody({ type: RunFlowRequestDto, required: false })
  @ApiResponse({ status: 201, type: RunFlowResponseDto })
  run(@Body() body: RunFlowRequestDto): Promise<RunFlowResponse> {
    return this.nuraeService.runFlow(body);
  }

  @Post('reset')
  @ApiOperation({
    summary: 'Reset server state for this token',
  })
  @ApiResponse({ status: 201, type: ResetResponseDto })
  reset(): Promise<{ messages: unknown[] }> {
    return this.nuraeService.reset();
  }

  @Post('test')
  @ApiOperation({
    summary:
      'Runs validation flow by sending exactly 30 messages and always reset server state afterwards (cleanup)',
  })
  @ApiBody({ type: RunTestFlowDto, required: false })
  @ApiResponse({ status: 201, type: TestFlowResponseDto })
  test(@Body() body: RunTestFlowDto): Promise<TestFlowResponse> {
    return this.nuraeService.runTest(body);
  }
}
