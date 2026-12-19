import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

@Component({
  selector: 'app-state-habeas-petition',
  imports: [RouterModule, PdfReaderComponent],
  templateUrl: './state-habeas-petition.component.html',
  styleUrls: ['./state-habeas-petition.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StateHabeasPetitionComponent {}
