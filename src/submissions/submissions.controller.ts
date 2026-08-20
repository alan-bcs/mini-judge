import { Controller, Post, Body, HttpCode, HttpStatus, Get, Param, NotFoundException } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';

@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  create(@Body() createSubmissionDto: CreateSubmissionDto) {
    return this.submissionsService.create(createSubmissionDto);
  }

  @Get('my-latest/:problemId/:userId')
  async findLatest(@Param('problemId') problemId: string, @Param('userId') userId: string) {
    const submission = await this.submissionsService.findLatest(problemId, userId);
    if (!submission) {
      throw new NotFoundException(`No submissions found`);
    }
    return submission;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const submission = await this.submissionsService.findOne(id);
    if (!submission) {
      throw new NotFoundException(`Submission with id ${id} not found`);
    }
    return submission;
  }
}
