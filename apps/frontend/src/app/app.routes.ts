import { Routes } from '@angular/router';
import { VehiclesComponent } from './pages/vehicles/vehicles.component';

export const routes: Routes = [
  { path: '', component: VehiclesComponent },
  { path: '**', redirectTo: '' },
];
