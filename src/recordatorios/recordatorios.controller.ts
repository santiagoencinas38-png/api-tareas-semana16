import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { RecordatoriosService } from './recordatorios.service.js';
import { CreateRecordatorioDto } from './dto/create-recordatorio.dto.js';
import { UpdateRecordatorioDto } from './dto/update-recordatorio.dto.js';

@Controller('recordatorios')
export class RecordatoriosController {
  constructor(private readonly recordatoriosService: RecordatoriosService) {}

  @Post()
  create(@Body() createRecordatorioDto: CreateRecordatorioDto) {
    return this.recordatoriosService.create(createRecordatorioDto);
  }

  @Get()
  findAll() {
    return this.recordatoriosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.recordatoriosService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRecordatorioDto: UpdateRecordatorioDto) {
    return this.recordatoriosService.update(+id, updateRecordatorioDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.recordatoriosService.remove(+id);
  }
}
