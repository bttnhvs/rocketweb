import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/core';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let html: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    html = TestBed.inject(DOCUMENT).documentElement;
    html.classList.remove('dark');
  });

  it('starts light when <html> has no .dark class', () => {
    const service = TestBed.inject(ThemeService);
    expect(service.theme()).toBe('light');
  });

  it('starts dark when the index.html script already set .dark', () => {
    html.classList.add('dark');
    const service = TestBed.inject(ThemeService);
    expect(service.theme()).toBe('dark');
  });

  it('toggle() switches between light and dark', () => {
    const service = TestBed.inject(ThemeService);
    service.toggle();
    expect(service.theme()).toBe('dark');
    service.toggle();
    expect(service.theme()).toBe('light');
  });

  it('puts the .dark class on <html> and remembers the choice', () => {
    const service = TestBed.inject(ThemeService);
    service.toggle();
    // The effect runs on the next change detection tick.
    TestBed.tick();
    expect(html.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('rw-theme')).toBe('dark');

    service.toggle();
    TestBed.tick();
    expect(html.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('rw-theme')).toBe('light');
  });
});
