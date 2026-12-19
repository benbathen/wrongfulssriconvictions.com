import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

@Component({
  selector: 'app-medically-induced-tremor',
  imports: [MatTooltipModule, RouterLink, PdfReaderComponent],
  templateUrl: './medically-induced-tremor.component.html',
  styleUrls: ['./medically-induced-tremor.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MedicallyInducedTremorComponent {}
