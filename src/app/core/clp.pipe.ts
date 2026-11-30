import { Pipe, PipeTransform } from '@angular/core';
import { formatClp } from './format';

@Pipe({ name: 'clp' })
export class ClpPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatClp(value ?? 0);
  }
}
