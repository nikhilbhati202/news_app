import { Body, Controller, Post } from '@nestjs/common';
import { UploadSignatureDto } from './dto/upload-signature.dto';
import { MediaService } from './media.service';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('cloudinary-signature')
  getUploadSignature(@Body() dto: UploadSignatureDto) {
    return this.mediaService.generateUploadSignature(dto.resourceType);
  }
}
