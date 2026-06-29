import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DateRange,
  DateRangePreset,
  formatRangeLabel,
  parseIsoDate,
  presetRange,
  toIsoDate,
} from '../../models/date-range.models';

interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  isStart: boolean;
  isEnd: boolean;
  inRange: boolean;
}

@Component({
  selector: 'app-date-range-picker',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './date-range-picker.component.html',
  styleUrl: './date-range-picker.component.scss',
})
export class DateRangePickerComponent implements OnChanges {
  @Input() dateFrom = '';
  @Input() dateTo = '';
  @Output() rangeApply = new EventEmitter<DateRange>();

  open = signal(false);
  draftFrom = signal('');
  draftTo = signal('');
  hoverIso = signal<string | null>(null);
  viewMonth = signal(new Date());
  activePreset = signal<DateRangePreset | null>(null);
  panelTop = signal(0);
  panelLeft = signal(0);
  panelWidth = signal(600);
  compact = signal(false);

  private readonly panelPadding = 12;
  private readonly panelMaxWidth = 600;

  presets: { id: DateRangePreset; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'last7', label: 'Last 7 days' },
    { id: 'last30', label: 'Last 30 days' },
    { id: 'thisMonth', label: 'This month' },
    { id: 'allTime', label: 'All time' },
  ];

  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dateFrom'] || changes['dateTo']) {
      this.draftFrom.set(this.dateFrom);
      this.draftTo.set(this.dateTo);
      if (this.dateFrom) {
        const d = parseIsoDate(this.dateFrom);
        if (d) this.viewMonth.set(new Date(d.getFullYear(), d.getMonth(), 1));
      }
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closePanel();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    if (!this.el.nativeElement.contains(event.target as Node)) {
      this.closePanel();
    }
  }

  @HostListener('window:resize')
  @HostListener('window:scroll')
  onViewportChange(): void {
    if (this.open()) this.positionPanel();
  }

  displayLabel(): string {
    return formatRangeLabel(this.dateFrom, this.dateTo);
  }

  formatDraft(): string {
    return formatRangeLabel(this.draftFrom(), this.draftTo() || this.draftFrom());
  }

  hasSelection(): boolean {
    return !!this.dateFrom || !!this.dateTo;
  }

  togglePanel(): void {
    if (this.open()) {
      this.closePanel();
      return;
    }
    this.draftFrom.set(this.dateFrom);
    this.draftTo.set(this.dateTo);
    this.activePreset.set(null);
    this.open.set(true);
    queueMicrotask(() => this.positionPanel());
  }

  private positionPanel(): void {
    const trigger = this.el.nativeElement.querySelector('.drp-trigger') as HTMLElement | null;
    if (!trigger) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(this.panelMaxWidth, vw - this.panelPadding * 2);
    this.panelWidth.set(width);
    this.compact.set(width < 560);

    const rect = trigger.getBoundingClientRect();
    let left = rect.left;
    if (left + width > vw - this.panelPadding) {
      left = vw - width - this.panelPadding;
    }
    left = Math.max(this.panelPadding, left);

    const estimatedHeight = this.compact() ? 380 : 420;
    let top = rect.bottom + 8;
    if (top + estimatedHeight > vh - this.panelPadding) {
      top = Math.max(this.panelPadding, rect.top - estimatedHeight - 8);
    }

    this.panelTop.set(top);
    this.panelLeft.set(left);
  }

  closePanel(): void {
    this.open.set(false);
    this.hoverIso.set(null);
  }

  applyPreset(preset: DateRangePreset): void {
    this.activePreset.set(preset);
    if (preset === 'allTime') {
      this.draftFrom.set('');
      this.draftTo.set('');
      this.commitRange({ from: '', to: '' });
      return;
    }
    const range = presetRange(preset);
    this.draftFrom.set(range.from);
    this.draftTo.set(range.to);
    const start = parseIsoDate(range.from);
    if (start) this.viewMonth.set(new Date(start.getFullYear(), start.getMonth(), 1));
    this.commitRange(range);
  }

  prevMonth(): void {
    const v = this.viewMonth();
    this.viewMonth.set(new Date(v.getFullYear(), v.getMonth() - 1, 1));
  }

  nextMonth(): void {
    const v = this.viewMonth();
    this.viewMonth.set(new Date(v.getFullYear(), v.getMonth() + 1, 1));
  }

  monthLabel(offset: number): string {
    const v = this.viewMonth();
    const d = new Date(v.getFullYear(), v.getMonth() + offset, 1);
    return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(d);
  }

  weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  calendarCells(offset: number): CalendarCell[] {
    const v = this.viewMonth();
    const monthStart = new Date(v.getFullYear(), v.getMonth() + offset, 1);
    const gridStart = new Date(monthStart);
    gridStart.setDate(gridStart.getDate() - gridStart.getDay());

    const from = this.draftFrom();
    const to = this.draftTo();
    const hover = this.hoverIso();
    const todayIso = toIsoDate(new Date());

    let rangeEnd = to;
    if (from && !to && hover) {
      rangeEnd = hover >= from ? hover : from;
    }

    const cells: CalendarCell[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      const iso = toIsoDate(d);
      const inMonth = d.getMonth() === monthStart.getMonth();
      const isStart = iso === from;
      const isEnd = iso === to || (!!from && !to && iso === hover);
      let inRange = false;
      if (from && rangeEnd) {
        const lo = from <= rangeEnd ? from : rangeEnd;
        const hi = from <= rangeEnd ? rangeEnd : from;
        inRange = iso >= lo && iso <= hi;
      }
      cells.push({
        iso,
        day: d.getDate(),
        inMonth,
        isToday: iso === todayIso,
        isStart,
        isEnd,
        inRange,
      });
    }
    return cells;
  }

  onDayHover(iso: string): void {
    if (this.draftFrom() && !this.draftTo()) {
      this.hoverIso.set(iso);
    }
  }

  onDayLeave(): void {
    this.hoverIso.set(null);
  }

  selectDay(iso: string): void {
    this.activePreset.set(null);
    const from = this.draftFrom();
    const to = this.draftTo();

    if (!from || (from && to)) {
      this.draftFrom.set(iso);
      this.draftTo.set('');
      this.hoverIso.set(null);
      return;
    }

    if (iso < from) {
      this.draftTo.set(from);
      this.draftFrom.set(iso);
    } else {
      this.draftTo.set(iso);
    }
    this.hoverIso.set(null);
  }

  applyCustom(): void {
    const from = this.draftFrom();
    const to = this.draftTo();
    if (from && !to) {
      this.draftTo.set(from);
    }
    this.commitRange({ from: this.draftFrom(), to: this.draftTo() || this.draftFrom() });
  }

  clearDraft(): void {
    this.draftFrom.set('');
    this.draftTo.set('');
    this.activePreset.set('allTime');
    this.commitRange({ from: '', to: '' });
  }

  private commitRange(range: DateRange): void {
    this.rangeApply.emit(range);
    this.closePanel();
  }
}
