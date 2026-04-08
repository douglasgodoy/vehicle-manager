import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Vehicle, VehiclePayload } from '../../models/vehicle.model';

@Component({
  selector: 'app-vehicle-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (visible) {
      <div class="overlay" (click)="onCancel()">
        <div class="dialog" (click)="$event.stopPropagation()">
          <div class="dialog__header">
            <h3 class="dialog__title">{{ vehicle ? 'Editar Veículo' : 'Novo Veículo' }}</h3>
            <button class="dialog__close" (click)="onCancel()">✕</button>
          </div>

          <form class="form" (ngSubmit)="onSubmit()">
            <div class="form__row form__row--2col">
              <div class="form__group">
                <label class="form__label">Placa</label>
                <input class="form__input" type="text"
                  [(ngModel)]="form.placa" name="placa"
                  placeholder="ABC1D23" maxlength="7"
                  [class.form__input--error]="errors['placa']"
                  (input)="form.placa = form.placa.toUpperCase()">
                @if (errors['placa']) {
                  <span class="form__error">{{ errors['placa'] }}</span>
                }
              </div>
              <div class="form__group">
                <label class="form__label">Ano</label>
                <input class="form__input" type="number"
                  [(ngModel)]="form.ano" name="ano"
                  placeholder="2024"
                  [class.form__input--error]="errors['ano']">
                @if (errors['ano']) {
                  <span class="form__error">{{ errors['ano'] }}</span>
                }
              </div>
            </div>

            <div class="form__row form__row--2col">
              <div class="form__group">
                <label class="form__label">Marca</label>
                <input class="form__input" type="text"
                  [(ngModel)]="form.marca" name="marca"
                  placeholder="Honda"
                  [class.form__input--error]="errors['marca']">
                @if (errors['marca']) {
                  <span class="form__error">{{ errors['marca'] }}</span>
                }
              </div>
              <div class="form__group">
                <label class="form__label">Modelo</label>
                <input class="form__input" type="text"
                  [(ngModel)]="form.modelo" name="modelo"
                  placeholder="Civic"
                  [class.form__input--error]="errors['modelo']">
                @if (errors['modelo']) {
                  <span class="form__error">{{ errors['modelo'] }}</span>
                }
              </div>
            </div>

            <div class="form__group">
              <label class="form__label">Chassi</label>
              <input class="form__input form__input--mono" type="text"
                [(ngModel)]="form.chassi" name="chassi"
                placeholder="1HGBH41JXMN109186" maxlength="17"
                [class.form__input--error]="errors['chassi']"
                (input)="form.chassi = form.chassi.toUpperCase()">
              @if (errors['chassi']) {
                <span class="form__error">{{ errors['chassi'] }}</span>
              }
            </div>

            <div class="form__group">
              <label class="form__label">Renavam</label>
              <input class="form__input form__input--mono" type="text"
                [(ngModel)]="form.renavam" name="renavam"
                placeholder="12345678901" maxlength="11"
                [class.form__input--error]="errors['renavam']">
              @if (errors['renavam']) {
                <span class="form__error">{{ errors['renavam'] }}</span>
              }
            </div>

            <div class="form__actions">
              <button type="button" class="btn btn--ghost" (click)="onCancel()">Cancelar</button>
              <button type="submit" class="btn btn--primary" [disabled]="submitting">
                {{ submitting ? 'Salvando...' : (vehicle ? 'Salvar' : 'Cadastrar') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9000;
      animation: fadeIn 0.2s ease;
    }
    .dialog {
      background: #1a1f2e;
      border: 1px solid rgba(245, 158, 11, 0.12);
      border-radius: 12px;
      padding: 0;
      max-width: 560px;
      width: 92%;
      animation: scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      overflow: hidden;
    }
    .dialog__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 24px 28px 0;
    }
    .dialog__title {
      font-family: 'Space Mono', monospace;
      font-size: 1.1rem;
      color: #f59e0b;
      margin: 0;
    }
    .dialog__close {
      background: none;
      border: none;
      color: #4a5568;
      font-size: 1.2rem;
      cursor: pointer;
      padding: 4px;
      transition: color 0.2s;
    }
    .dialog__close:hover { color: #e8ecf1; }
    .form {
      padding: 24px 28px 28px;
    }
    .form__row { margin-bottom: 0; }
    .form__row--2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .form__group {
      margin-bottom: 20px;
    }
    .form__label {
      display: block;
      font-family: 'Space Mono', monospace;
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #6b7280;
      margin-bottom: 8px;
    }
    .form__input {
      width: 100%;
      background: #0d0f14;
      border: 1px solid #2a3040;
      border-radius: 6px;
      padding: 12px 14px;
      color: #e8ecf1;
      font-family: 'Outfit', sans-serif;
      font-size: 0.9rem;
      transition: all 0.2s ease;
      box-sizing: border-box;
    }
    .form__input::placeholder { color: #3a4050; }
    .form__input:focus {
      outline: none;
      border-color: #f59e0b;
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
    }
    .form__input--mono {
      font-family: 'Space Mono', monospace;
      font-size: 0.85rem;
      letter-spacing: 0.05em;
    }
    .form__input--error {
      border-color: #ef4444;
    }
    .form__error {
      display: block;
      font-family: 'Outfit', sans-serif;
      font-size: 0.75rem;
      color: #fca5a5;
      margin-top: 4px;
    }
    .form__actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 8px;
      padding-top: 20px;
      border-top: 1px solid #1e2433;
    }
    .btn {
      font-family: 'Space Mono', monospace;
      font-size: 0.8rem;
      padding: 10px 20px;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.2s ease;
    }
    .btn--ghost {
      background: transparent;
      border: 1px solid #2a3040;
      color: #8b95a5;
    }
    .btn--ghost:hover {
      border-color: #3a4050;
      color: #e8ecf1;
    }
    .btn--primary {
      background: rgba(245, 158, 11, 0.15);
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: #f59e0b;
    }
    .btn--primary:hover {
      background: rgba(245, 158, 11, 0.25);
      color: #fbbf24;
    }
    .btn--primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes scaleIn {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    @media (max-width: 600px) {
      .form__row--2col {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class VehicleFormComponent implements OnChanges {
  @Input() visible = false;
  @Input() vehicle: Vehicle | null = null;
  @Output() saved = new EventEmitter<VehiclePayload>();
  @Output() cancelled = new EventEmitter<void>();

  submitting = false;
  errors: Record<string, string> = {};

  form: VehiclePayload = {
    placa: '',
    chassi: '',
    renavam: '',
    modelo: '',
    marca: '',
    ano: new Date().getFullYear(),
  };

  ngOnChanges(changes: SimpleChanges) {
    if (changes['visible'] && this.visible) {
      if (this.vehicle) {
        this.form = {
          placa: this.vehicle.placa,
          chassi: this.vehicle.chassi,
          renavam: this.vehicle.renavam,
          modelo: this.vehicle.modelo,
          marca: this.vehicle.marca,
          ano: this.vehicle.ano,
        };
      } else {
        this.form = { placa: '', chassi: '', renavam: '', modelo: '', marca: '', ano: new Date().getFullYear() };
      }
      this.errors = {};
      this.submitting = false;
    }
  }

  validate(): boolean {
    this.errors = {};
    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(this.form.placa)) {
      this.errors['placa'] = 'Formato Mercosul: ABC1D23';
    }
    if (this.form.chassi.length !== 17) {
      this.errors['chassi'] = 'Chassi deve ter 17 caracteres';
    }
    if (!/^\d{11}$/.test(this.form.renavam)) {
      this.errors['renavam'] = 'Renavam deve ter 11 dígitos';
    }
    if (!this.form.modelo.trim()) {
      this.errors['modelo'] = 'Modelo é obrigatório';
    }
    if (!this.form.marca.trim()) {
      this.errors['marca'] = 'Marca é obrigatória';
    }
    const currentYear = new Date().getFullYear();
    if (!this.form.ano || this.form.ano < 1886 || this.form.ano > currentYear + 1) {
      this.errors['ano'] = `Ano deve ser entre 1886 e ${currentYear + 1}`;
    }
    return Object.keys(this.errors).length === 0;
  }

  onSubmit() {
    if (!this.validate()) return;
    this.submitting = true;
    this.saved.emit({ ...this.form });
  }

  onCancel() {
    this.cancelled.emit();
  }
}
