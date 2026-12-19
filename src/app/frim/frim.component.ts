import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

@Component({
  selector: 'app-frim',
  imports: [RouterModule, PdfReaderComponent],
  templateUrl: './frim.component.html',
  styleUrls: ['./frim.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FrimComponent {}
