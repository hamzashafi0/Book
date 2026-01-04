# Data Model: UI Upgrade for Docusaurus-Based Book Project

**Feature**: 1-ui-upgrade
**Created**: 2025-12-31
**Status**: Draft

## UI Theme Entity

**Definition**: Visual styling configuration including color schemes, typography, and layout properties that can be switched between light and dark modes

**Attributes**:
- `themeId` (string): Unique identifier for the theme configuration
- `themeType` (enum: "light" | "dark"): Current theme mode
- `colorPalette` (object): Collection of color values for different UI elements
  - `primary` (string): Primary brand color
  - `secondary` (string): Secondary accent color
  - `background` (string): Background color
  - `text` (string): Text color
  - `border` (string): Border color
- `typography` (object): Typography settings
  - `baseFontSize` (string): Base font size (e.g., "16px")
  - `headingScale` (object): Font sizes for H1-H6
  - `fontFamily` (string): Font family for body text
  - `headingFontFamily` (string): Font family for headings
- `layoutSettings` (object): Layout configuration
  - `maxWidth` (string): Maximum container width
  - `spacingUnit` (string): Base spacing unit (e.g., "1rem")
  - `borderRadius` (string): Default border radius

**Validation Rules**:
- `themeType` must be either "light" or "dark"
- All color values must be valid CSS color formats
- Contrast ratios must meet WCAG AA standards (4.5:1 for normal text)
- `baseFontSize` must be at least 16px for accessibility

**State Transitions**:
- Default: Light theme
- Toggle: Switch between light and dark modes
- Persist: Save user preference to local storage

## Navigation Structure

**Definition**: Hierarchical organization of book content including modules, sections, and subsections with search capability

**Attributes**:
- `navigationId` (string): Unique identifier for navigation structure
- `modules` (array): List of top-level modules
  - `moduleId` (string): Unique identifier for the module
  - `title` (string): Module title
  - `icon` (string): Icon identifier for the module
  - `sections` (array): List of sections within the module
    - `sectionId` (string): Unique identifier for the section
    - `title` (string): Section title
    - `path` (string): URL path to the section
    - `isCompleted` (boolean): Whether the user has completed this section
- `searchIndex` (object): Search functionality configuration
  - `enabled` (boolean): Whether search is enabled
  - `searchPlaceholder` (string): Placeholder text for search input
- `breadcrumbConfig` (object): Breadcrumb navigation settings
  - `showBreadcrumbs` (boolean): Whether to show breadcrumbs
  - `separator` (string): Separator character (e.g., ">")

**Validation Rules**:
- Module titles must be unique within the navigation structure
- Section paths must be valid relative URLs
- Icons must correspond to available icon library options
- Navigation structure must maintain proper hierarchy

**State Transitions**:
- Initialize: Load navigation structure from configuration
- Update: Update completion status as user progresses
- Filter: Filter navigation based on search queries

## Progress Tracking

**Definition**: User-specific data tracking reading position and completion percentage across different sections

**Attributes**:
- `progressId` (string): Unique identifier for progress tracking
- `userId` (string): User identifier (or session-based ID)
- `sectionsProgress` (array): Progress data for each section
  - `sectionId` (string): Identifier for the section
  - `readPosition` (number): Scroll position percentage (0-100)
  - `completed` (boolean): Whether section is marked as completed
  - `lastAccessed` (date): Timestamp of last access
  - `timeSpent` (number): Time spent reading in seconds
- `overallProgress` (number): Overall completion percentage (0-100)
- `lastReadSection` (string): ID of the last accessed section

**Validation Rules**:
- `readPosition` must be between 0 and 100
- `overallProgress` must be between 0 and 100
- `timeSpent` must be non-negative
- `lastAccessed` must be a valid timestamp

**State Transitions**:
- Initialize: Create progress record for new user
- Update: Update progress as user reads content
- Complete: Mark section as completed
- Reset: Clear progress data

## Relationships

### UI Theme ↔ Navigation Structure
- Navigation structure styling is determined by the active UI theme
- Theme colors are applied to navigation elements
- Typography settings affect navigation text appearance

### Navigation Structure ↔ Progress Tracking
- Progress tracking is associated with specific sections in the navigation structure
- Completion status in progress tracking updates navigation indicators
- Last accessed section in progress tracking influences navigation state

## Constraints

1. **Performance**: All data operations must complete within 100ms to maintain responsive UI
2. **Storage**: Local storage usage must remain under 5MB to avoid browser limitations
3. **Privacy**: Progress tracking data must not contain personally identifiable information
4. **Synchronization**: Theme preferences must persist across browser sessions
5. **Accessibility**: All data representations must be compatible with screen readers

## Access Patterns

1. **Theme Switching**: Frequent read/write operations when user toggles theme
2. **Progress Updates**: Continuous read/write operations as user scrolls through content
3. **Navigation Rendering**: Frequent read operations to display navigation structure
4. **Search Operations**: Occasional read operations for search functionality