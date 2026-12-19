import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-home',
  imports: [MatCardModule],
  template: `
    <mat-card appearance="raised">
      <mat-card-content>
        <h1>Bem-vindo!</h1>
        <p>Sistema para exemplificar a construção de um cadastro em Angular.</p>
      </mat-card-content>
    </mat-card>
  `,
  styles: `
    h1 {
      font-size: 3rem;
      font-weight: 300;
    }

    p {
      margin: 0;
      color: #5f6368;
      font-size: 1.1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
