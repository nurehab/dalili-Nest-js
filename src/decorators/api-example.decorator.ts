/* eslint-disable prettier/prettier */
import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export function ApiExample(example: any, description?: string) {
  return applyDecorators(
    ApiProperty({
      example,
      description: description || `Example: ${JSON.stringify(example)}`,
    }),
  );
}
