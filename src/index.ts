// Export utils
export { cn } from './utils/cn';
export { cleanCpf, formatCpf, isValidCpf, maskCpf } from './utils/cpfValidator';
export { getImageDimensions, lerDimensoesImagem, type ImageDimensions } from './utils/image';

// Export atomic components
export { Button, type ButtonProps } from './components/Button';
export { CopyButton, type CopyButtonProps } from './components/CopyButton';
export { Input, type InputProps, type InputVariant, type InputSize } from './components/Input';
export {
  CurrencyInput,
  type CurrencyInputProps,
  type CurrencyInputVariant,
  type CurrencyInputSize,
} from './components/CurrencyInput';
export {
  ImageUploadInput,
  type ImageUploadInputProps,
  type ImageUploadSize,
} from './components/ImageUploadInput';
export { Select, type SelectProps, type SelectOption, type SelectVariant, type SelectSize } from './components/Select';
export {
  MultiSelect,
  type MultiSelectProps,
  type MultiSelectOption,
  type MultiSelectVariant,
  type MultiSelectSize,
} from './components/MultiSelect';
export { Textarea, type TextareaProps } from './components/Textarea';
export { Checkbox, type CheckboxProps } from './components/Checkbox';
export { Switch, type SwitchProps } from './components/Switch';
export { SwitchCard, type SwitchCardProps, type SwitchCardColor, type SwitchCardSize } from './components/SwitchCard';
export { Badge, type BadgeProps } from './components/Badge';
export { Skeleton, type SkeletonProps } from './components/Skeleton';
export { IconButton, type IconButtonProps, type IconButtonVariant, type IconButtonSize } from './components/IconButton';

// Export molecular & structural components
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  type CardProps,
  type CardHeaderProps,
  type CardTitleProps,
  type CardDescriptionProps,
  type CardContentProps,
  type CardFooterProps,
} from './components/Card';
export {
  AppShell,
  AppHeader,
  AppSidebar,
  type AppShellProps,
  type AppHeaderProps,
  type AppSidebarProps,
} from './components/AppShell';
export { StatCard, type StatCardProps } from './components/StatCard';
export { Alert, type AlertProps } from './components/Alert';
export {
  TableContainer,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
  type TableContainerProps,
  type TableProps,
} from './components/Table';
export {
  ResponsiveDataList,
  DataCard,
  DataCardHeader,
  DataCardBody,
  DataCardField,
  DataCardFooter,
  type ResponsiveDataListProps,
  type DataCardProps,
  type DataCardHeaderProps,
  type DataCardBodyProps,
  type DataCardFieldProps,
  type DataCardFooterProps,
} from './components/ResponsiveDataList';
export { FilterBar, type FilterBarProps } from './components/FilterBar';
export { PageHeader, type PageHeaderProps } from './components/PageHeader';
export { Loading, type LoadingProps } from './components/Loading';
export { Modal, type ModalProps } from './components/Modal';
export { ConfirmDialog, type ConfirmDialogProps } from './components/ConfirmDialog';
export { EmptyState, type EmptyStateProps } from './components/EmptyState';
export { SearchBar, type SearchBarProps } from './components/SearchBar';
export { DatePicker, type DatePickerProps } from './components/DatePicker';
export { DateSelector, type DateSelectorProps } from './components/DateSelector';
export { DateSeparator, type DateSeparatorProps } from './components/DateSeparator';
export { Tabs, type TabsProps, type TabItem } from './components/Tabs';
export { SegmentedControl, type SegmentedControlProps, type SegmentedControlOption } from './components/SegmentedControl';
export { HeroBanner, type HeroBannerProps, type HeroAction } from './components/HeroBanner';
export { BannerCTA, type BannerCTAProps } from './components/BannerCTA';
export { StepCards, type StepCardsProps, type StepItem } from './components/StepCards';
export { CourtSelector, type CourtSelectorProps, type CourtItem } from './components/CourtSelector';
export { Pagination, type PaginationProps } from './components/Pagination';

// Export domain components
export { VideoPreviewModal, type VideoPreviewModalProps, type VideoPreviewItem } from './components/VideoPreviewModal';
export { HighlightVideoCard, type HighlightVideoCardProps, type HighlightVideoData } from './components/HighlightVideoCard';
export { VideoCard, type VideoCardProps, type VideoData } from './components/VideoCard';
export { ArenaCard, type ArenaCardProps, type ArenaData } from './components/ArenaCard';
export { ArenaPosterCard, type ArenaPosterCardProps } from './components/ArenaPosterCard';
export { ArenaProfileHeader, type ArenaProfileHeaderProps } from './components/ArenaProfileHeader';
export { SponsorCarousel, type SponsorCarouselProps, type SponsorItem } from './components/SponsorCarousel';
export { LikeButton, type LikeButtonProps } from './components/LikeButton';
export { FavoriteButton, type FavoriteButtonProps } from './components/FavoriteButton';
export { DownloadButton, type DownloadButtonProps } from './components/DownloadButton';
export { Logo, type LogoProps } from './components/Logo';
export { ShareLinkModal, type ShareLinkModalProps } from './components/ShareLinkModal';
export { PixPaymentModal, type PixPaymentModalProps } from './components/PixPaymentModal';
export { ReceiptModal, type ReceiptModalProps } from './components/ReceiptModal';
export { StoriesOverlay, type StoriesOverlayProps } from './components/StoriesOverlay';

// Export report & print components
export {
  ReportViewerModal,
  type ReportViewerModalProps,
  ReportHeader,
  type ReportHeaderProps,
  ReportMiniHeader,
  ReportFooter,
  type ReportFooterProps,
  ReportTable,
  type ReportTableProps,
  ReportSummary,
  type ReportSummaryProps,
  useReportEngine,
  type UseReportEngineReturn,
  exportReportToCsv,
  type ReportOrientation,
  type ReportColumn,
  type ReportGroupOption,
  type ReportSortOption,
  type ReportSummaryMetric,
  type ReportEmitterInfo,
  type ReportFilterBadge,
  type ReportConfig,
  type ReportGroupData,
} from './components/report';

// Export Calendar components & utilities
export {
  Calendar,
  CalendarToolbar,
  CalendarDayView,
  CalendarWeekView,
  CalendarMonthView,
  CalendarYearView,
  CalendarItemFormModal,
  CalendarItemDetailModal,
  CalendarDuplicateModal,
  CalendarCatalogModal,
  CalendarRecurrenceFields,
  useCalendarState,
  CALENDAR_COLOR_STYLES,
  CALENDAR_COLOR_OPTIONS,
  CALENDAR_KIND_META,
  CALENDAR_STATUS_META,
  resolveItemColor,
  parseLocalDate,
  formatLocalDate,
  getTodayDateString,
  addDays,
  addMonths,
  addYears,
  getWeekDates,
  getMonthGridDates,
  getVisibleRange,
  formatDisplayDate,
  formatPeriodLabel,
  expandCalendarOccurrences,
  computeDayOverlapLayout,
  buildDuplicatedItem,
  describeRecurrence,
  type CalendarToolbarProps,
  type CalendarDayViewProps,
  type CalendarWeekViewProps,
  type CalendarMonthViewProps,
  type CalendarYearViewProps,
  type CalendarItemFormModalProps,
  type CalendarItemDetailModalProps,
  type CalendarDuplicateModalProps,
  type CalendarCatalogModalProps,
  type CalendarRecurrenceFieldsProps,
  type CalendarView,
  type CalendarItemKind,
  type CalendarColor,
  type CalendarItemStatus,
  type CalendarRecurrenceFrequency,
  type CalendarRecurrenceRule,
  type CalendarParticipant,
  type CalendarInstructor,
  type CalendarClassGroup,
  type CalendarResource,
  type CalendarItem,
  type CalendarOccurrence,
  type CalendarDuplicateOptions,
  type CalendarFilterState,
  type CalendarProps,
} from './components/calendar';

// Export Toast & Notifications
export {
  ToastProvider,
  useToast,
  type ToastVariant,
  type ToastItem,
  type ToastAction,
  type ToastInput,
  type ToastContextValue,
  type ToastProviderProps,
} from './components/Toast';

// Export theme
export {
  ThemeProvider,
  useTheme,
  ThemeToggle,
  type Theme,
  type ResolvedTheme,
  type ThemeContextValue,
  type ThemeProviderProps,
  type ThemeToggleProps,
} from './theme';

// Export styles
import './styles/theme.css';

