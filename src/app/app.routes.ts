import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { ContactComponent } from './pages/contact/contact.component';
import { ProtocolsComponent } from './pages/protocols/protocols.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'protocols', component: ProtocolsComponent },
  { path: '**', redirectTo: '' }
];