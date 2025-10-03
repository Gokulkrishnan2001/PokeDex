import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-search',
  standalone: true,              // ✅ standalone component
  imports: [CommonModule, FormsModule, HttpClientModule], // ✅ fixes ngIf, ngModel, ngForm
  templateUrl: './search.html',
  styleUrls: ['./search.css']
})
export class Search {   // ✅ class name now matches app.routes.ts
  pokemonName: string = '';
  img: string | null = null;
  sound: string | null = null;

  @ViewChild('cry') cryRef!: ElementRef<HTMLAudioElement>;

  isPlaying: boolean = false;
  duration: number = 0;
  currentTime: number = 0;

  constructor(private http: HttpClient) {}

  // Search Pokémon
  onSubmit() {
    if (!this.pokemonName) return;
    this.http
      .get<any>(`https://pokeapi.co/api/v2/pokemon/${this.pokemonName.toLowerCase()}`)
      .subscribe({
        next: (data) => {
          this.img = data.sprites.front_default;
          this.sound = data.cries?.latest || data.cries?.legacy || null;
        },
        error: () => {
          this.img = null;
          this.sound = null;
          alert('Pokémon not found');
        }
      });
  }

  togglePlay() {
    const audio = this.cryRef?.nativeElement;
    if (!audio) return;
    if (this.isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
  }

  onLoadedMetadata() {
    const audio = this.cryRef?.nativeElement;
    if (audio) {
      this.duration = audio.duration;
    }
  }

  onTimeUpdate() {
    const audio = this.cryRef?.nativeElement;
    if (audio) {
      this.currentTime = audio.currentTime;
      this.isPlaying = !audio.paused;
    }
  }

  seek(event: Event) {
    const audio = this.cryRef?.nativeElement;
    const input = event.target as HTMLInputElement;
    if (audio) {
      audio.currentTime = parseFloat(input.value);
    }
  }

  formatTime(time: number): string {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60)
      .toString()
      .padStart(2, '0');
    return `${minutes}:${seconds}`;
  }
}
