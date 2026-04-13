#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to the smart-uds-atoms library source – resolve relative to this file
const LIBRARY_ROOT = join(__dirname, '../../smart-uds-atoms-nextjs-typescript');
const COMPONENTS_ROOT = join(LIBRARY_ROOT, 'src/components');

// ─── Component Catalog ────────────────────────────────────────────────────────

interface ComponentEntry {
  name: string;
  category: string;
  subcategory?: string;
  description: string;
  importPath: string;
  propsFile?: string;
  tags: string[];
}

const COMPONENT_CATALOG: ComponentEntry[] = [
  // Atoms
  {
    name: 'Avatar',
    category: 'Atoms',
    description: 'Displays a user profile image with optional status indicator, notification badge, or initials fallback.',
    importPath: 'Atoms/Avatar',
    propsFile: 'Atoms/Avatar/AvatarProps.interface.tsx',
    tags: ['image', 'user', 'profile', 'status'],
  },
  {
    name: 'Badge',
    category: 'Atoms',
    description: 'Small label component for counts, statuses, or labels with configurable scale.',
    importPath: 'Atoms/Badge',
    propsFile: 'Atoms/Badge/BadgeProps.interface.tsx',
    tags: ['label', 'count', 'notification', 'status'],
  },
  {
    name: 'Button',
    category: 'Atoms',
    description: 'Versatile button with multiple variants (default, outline, pill, bordered, three-d, elevated, link, icon, groups) and sizes.',
    importPath: 'Atoms/Button',
    propsFile: 'Atoms/Button/ButtonProps.interface.tsx',
    tags: ['button', 'action', 'cta', 'click'],
  },
  {
    name: 'ColorPicker',
    category: 'Atoms',
    description: 'Color selection input with optional hex text input.',
    importPath: 'Atoms/ColorPicker',
    propsFile: 'Atoms/ColorPicker/ColorPickerProps.interface.tsx',
    tags: ['color', 'input', 'picker', 'hex'],
  },
  {
    name: 'CustomLink',
    category: 'Atoms',
    description: 'Styled anchor/link component with underline options and click handlers.',
    importPath: 'Atoms/CustomLink',
    propsFile: 'Atoms/CustomLink/CustomLink.interface.tsx',
    tags: ['link', 'anchor', 'navigation', 'href'],
  },
  {
    name: 'Divider',
    category: 'Atoms',
    description: 'Horizontal or vertical separator with configurable thickness.',
    importPath: 'Atoms/Divider',
    propsFile: 'Atoms/Divider/DividerProps.interface.tsx',
    tags: ['separator', 'line', 'layout'],
  },
  {
    name: 'Icon',
    category: 'Atoms',
    description: 'Renders Heroicons by name in outline or solid variant.',
    importPath: 'Atoms/Icon',
    propsFile: 'Atoms/Icon/IconProps.interface.tsx',
    tags: ['icon', 'heroicons', 'svg', 'symbol'],
  },
  {
    name: 'Label',
    category: 'Atoms',
    description: 'HTML label element tied to a form input via htmlFor.',
    importPath: 'Atoms/Label',
    propsFile: 'Atoms/Label/LabelProps.interface.tsx',
    tags: ['label', 'form', 'accessibility'],
  },
  {
    name: 'List',
    category: 'Atoms',
    description: 'Ordered or unordered list supporting avatars, roles, status, and sub-text per item.',
    importPath: 'Atoms/List',
    propsFile: 'Atoms/List/ListProps.interface.tsx',
    tags: ['list', 'items', 'ordered', 'unordered'],
  },
  {
    name: 'Loader',
    category: 'Atoms',
    description: 'Skeleton/placeholder loader in line, circle, text, image, or card variants.',
    importPath: 'Atoms/Loader',
    propsFile: 'Atoms/Loader/LoaderProps.interface.tsx',
    tags: ['skeleton', 'loading', 'placeholder', 'spinner'],
  },
  {
    name: 'Paragraph',
    category: 'Atoms',
    description: 'Text paragraph with configurable font weight.',
    importPath: 'Atoms/Paragraph',
    propsFile: 'Atoms/Paragraph/ParagraphProps.interface.tsx',
    tags: ['text', 'paragraph', 'typography'],
  },
  {
    name: 'ProgressBar',
    category: 'Atoms',
    description: 'Horizontal progress indicator with optional striped style.',
    importPath: 'Atoms/ProgressBar',
    propsFile: 'Atoms/ProgressBar/ProgressBarProps.interface.tsx',
    tags: ['progress', 'bar', 'loading', 'percentage'],
  },
  {
    name: 'Quote',
    category: 'Atoms',
    description: 'Blockquote component with content, author, source, and optional decorative icon.',
    importPath: 'Atoms/Quote',
    propsFile: 'Atoms/Quote/QuoteProps.interface.tsx',
    tags: ['quote', 'blockquote', 'testimonial', 'citation'],
  },
  {
    name: 'Spinner',
    category: 'Atoms',
    description: 'Animated loading spinner with configurable width and height.',
    importPath: 'Atoms/Spinner',
    propsFile: 'Atoms/Spinner/SpinnerProps.interface.tsx',
    tags: ['spinner', 'loading', 'animation'],
  },
  {
    name: 'Tag',
    category: 'Atoms',
    description: 'Dismissible or static tag/chip with optional icon and remove handler.',
    importPath: 'Atoms/Tag',
    propsFile: 'Atoms/Tag/TagProps.interface.tsx',
    tags: ['tag', 'chip', 'label', 'removable'],
  },
  {
    name: 'Tooltip',
    category: 'Atoms',
    description: 'Hover tooltip positioned top, bottom, left, or right relative to its trigger child.',
    importPath: 'Atoms/Tooltip',
    propsFile: 'Atoms/Tooltip/TooltipProps.interface.tsx',
    tags: ['tooltip', 'hover', 'popup', 'hint'],
  },
  {
    name: 'UDSImage',
    category: 'Atoms',
    description: 'Next.js Image wrapper with error handling.',
    importPath: 'Atoms/UDSImage',
    propsFile: 'Atoms/UDSImage/UDSImage.interface.tsx',
    tags: ['image', 'nextjs', 'picture'],
  },
  {
    name: 'Video',
    category: 'Atoms',
    description: 'HTML5 video element with optional custom controls, autoplay, and loop support.',
    importPath: 'Atoms/Video',
    propsFile: 'Atoms/Video/VideoProps.interface.tsx',
    tags: ['video', 'media', 'player'],
  },
  // Input Atoms
  {
    name: 'Checkbox',
    category: 'Atoms',
    subcategory: 'InputGroup',
    description: 'Styled checkbox input with label, size variants, and indeterminate state.',
    importPath: 'Atoms/InputGroup/Checkbox',
    propsFile: 'Atoms/InputGroup/Checkbox/CheckboxProps.interface.tsx',
    tags: ['checkbox', 'input', 'form', 'toggle'],
  },
  {
    name: 'Input',
    category: 'Atoms',
    subcategory: 'InputGroup',
    description: 'Text, email, password, number, and date input with validation, icons, and size variants.',
    importPath: 'Atoms/InputGroup/Input',
    propsFile: 'Atoms/InputGroup/Input/InputProps.interface.tsx',
    tags: ['input', 'text', 'form', 'validation', 'password', 'email'],
  },
  {
    name: 'RadioButton',
    category: 'Atoms',
    subcategory: 'InputGroup',
    description: 'Styled radio button with label and size variants.',
    importPath: 'Atoms/InputGroup/RadioButton',
    propsFile: 'Atoms/InputGroup/RadioButton/RadioButtonProps.interface.tsx',
    tags: ['radio', 'input', 'form', 'selection'],
  },
  {
    name: 'Select',
    category: 'Atoms',
    subcategory: 'InputGroup',
    description: 'Native select dropdown with configurable options, placeholder, error state, and size.',
    importPath: 'Atoms/InputGroup/Select',
    propsFile: 'Atoms/InputGroup/Select/SelectProps.interface.tsx',
    tags: ['select', 'dropdown', 'form', 'options'],
  },
  {
    name: 'SelectMenus',
    category: 'Atoms',
    subcategory: 'InputGroup',
    description: 'Custom-styled select menu with avatar support per item.',
    importPath: 'Atoms/InputGroup/SelectMenus',
    propsFile: 'Atoms/InputGroup/SelectMenus/SelectMenus.interface.tsx',
    tags: ['select', 'menu', 'dropdown', 'avatar'],
  },
  {
    name: 'Slider',
    category: 'Atoms',
    subcategory: 'InputGroup',
    description: 'Range slider input with min/max/step and custom color/border/background.',
    importPath: 'Atoms/InputGroup/Slider',
    propsFile: 'Atoms/InputGroup/Slider/SliderProps.interface.tsx',
    tags: ['slider', 'range', 'input', 'number'],
  },
  {
    name: 'Switch',
    category: 'Atoms',
    subcategory: 'InputGroup',
    description: 'Toggle switch with on/off labels and size variants.',
    importPath: 'Atoms/InputGroup/Switch',
    propsFile: 'Atoms/InputGroup/Switch/SwitchProps.interface.tsx',
    tags: ['switch', 'toggle', 'boolean', 'on/off'],
  },
  {
    name: 'TextArea',
    category: 'Atoms',
    subcategory: 'InputGroup',
    description: 'Multi-line text input with optional character counter and validation.',
    importPath: 'Atoms/InputGroup/TextArea',
    propsFile: 'Atoms/InputGroup/TextArea/TextAreaProps.interface.tsx',
    tags: ['textarea', 'input', 'multiline', 'form'],
  },
  // Molecules
  {
    name: 'Accordion',
    category: 'Molecules',
    description: 'Collapsible content sections with optional multi-expand, variants, and custom icons.',
    importPath: 'Molecules/Accordion',
    propsFile: 'Molecules/Accordion/AccordionProps.interface.tsx',
    tags: ['accordion', 'collapse', 'expand', 'faq'],
  },
  {
    name: 'AccordionItem',
    category: 'Molecules',
    description: 'Individual collapsible item used inside Accordion.',
    importPath: 'Molecules/AccordionItem',
    propsFile: 'Molecules/AccordionItem/AccordionItemProps.interface.tsx',
    tags: ['accordion', 'item', 'collapsible'],
  },
  {
    name: 'Alert',
    category: 'Molecules',
    description: 'Contextual message banner for success, error, warning, or info with optional dismiss.',
    importPath: 'Molecules/Alert',
    propsFile: 'Molecules/Alert/AlertProps.interface.tsx',
    tags: ['alert', 'notification', 'message', 'feedback'],
  },
  {
    name: 'Breadcrumb',
    category: 'Molecules',
    description: 'Navigation trail showing the current page path with configurable separator.',
    importPath: 'Molecules/Breadcrumb',
    propsFile: 'Molecules/Breadcrumb/BreadcrumbProps.interface.tsx',
    tags: ['breadcrumb', 'navigation', 'path', 'trail'],
  },
  {
    name: 'FileUploader',
    category: 'Molecules',
    description: 'Drag-and-drop file upload with type/size validation and multi-file support.',
    importPath: 'Molecules/FileUploader',
    propsFile: 'Molecules/FileUploader/FileUploaderProps.interface.tsx',
    tags: ['upload', 'file', 'drag-drop', 'input'],
  },
  {
    name: 'FlyoutMenus',
    category: 'Molecules',
    description: 'Popover-style flyout navigation menu.',
    importPath: 'Molecules/FlyoutMenus',
    propsFile: 'Molecules/FlyoutMenus/FlyoutMenus.interface.tsx',
    tags: ['flyout', 'menu', 'popover', 'navigation'],
  },
  {
    name: 'InfoBanner',
    category: 'Molecules',
    description: 'Full-width informational banner strip.',
    importPath: 'Molecules/InfoBanner',
    propsFile: 'Molecules/InfoBanner/InfoBanners.interface.tsx',
    tags: ['banner', 'info', 'announcement'],
  },
  {
    name: 'ModalDialogs',
    category: 'Molecules',
    description: 'Accessible modal dialog with confirm/cancel actions and optional React Portal rendering.',
    importPath: 'Molecules/ModalDialogs',
    propsFile: 'Molecules/ModalDialogs/ModalDialogsProps.interface.tsx',
    tags: ['modal', 'dialog', 'popup', 'overlay'],
  },
  {
    name: 'Pagination',
    category: 'Molecules',
    description: 'Page navigation controls for paginated data.',
    importPath: 'Molecules/Pagination',
    propsFile: 'Molecules/Pagination/PaginationProps.interface.tsx',
    tags: ['pagination', 'paging', 'navigation', 'table'],
  },
  {
    name: 'Rating',
    category: 'Molecules',
    description: 'Star rating display with optional interactive mode.',
    importPath: 'Molecules/Rating',
    propsFile: 'Molecules/Rating/RatingProps.interface.tsx',
    tags: ['rating', 'stars', 'review', 'feedback'],
  },
  {
    name: 'SearchBar',
    category: 'Molecules',
    description: 'Search input with live results dropdown from a data array.',
    importPath: 'Molecules/SearchBar',
    propsFile: 'Molecules/SearchBar/SearchBarProps.interface.tsx',
    tags: ['search', 'input', 'autocomplete', 'filter'],
  },
  {
    name: 'SmartCard',
    category: 'Molecules',
    description: 'Generic card with title, body, image, and footer sections.',
    importPath: 'Molecules/SmartCard',
    propsFile: 'Molecules/SmartCard/SmartCard.interface.tsx',
    tags: ['card', 'container', 'layout', 'generic'],
  },
  {
    name: 'Stepper',
    category: 'Molecules',
    description: 'Multi-step progress indicator in horizontal or vertical orientation.',
    importPath: 'Molecules/Stepper',
    propsFile: 'Molecules/Stepper/Stepper.interface.tsx',
    tags: ['stepper', 'wizard', 'steps', 'progress'],
  },
  {
    name: 'Table',
    category: 'Molecules',
    description: 'Data table with sortable columns, row click handler, and built-in pagination.',
    importPath: 'Molecules/Table',
    propsFile: 'Molecules/Table/TableProps.interface.tsx',
    tags: ['table', 'data', 'sort', 'grid', 'rows'],
  },
  {
    name: 'Tabs',
    category: 'Molecules',
    description: 'Tabbed content panels with disabled tab support and change callback.',
    importPath: 'Molecules/Tabs',
    propsFile: 'Molecules/Tabs/TabsProps.interface.tsx',
    tags: ['tabs', 'navigation', 'panels', 'sections'],
  },
  {
    name: 'ToastNotification',
    category: 'Molecules',
    description: 'Auto-dismissing toast message with position, type, and duration options.',
    importPath: 'Molecules/ToastNotification',
    propsFile: 'Molecules/ToastNotification/ToastNotificationProps.interface.tsx',
    tags: ['toast', 'notification', 'snackbar', 'message'],
  },
  // Card Molecules
  {
    name: 'BlogPostCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Card for displaying a blog post with cover image, title, description, and author.',
    importPath: 'Molecules/CardsGroup/BlogPostCard',
    propsFile: 'Molecules/CardsGroup/BlogPostCard/BlogPostCard.interface.tsx',
    tags: ['card', 'blog', 'post', 'article'],
  },
  {
    name: 'CTACard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Call-to-action card with email subscription form.',
    importPath: 'Molecules/CardsGroup/CTACard',
    propsFile: 'Molecules/CardsGroup/CTACard/CTACardProps.interface.tsx',
    tags: ['cta', 'card', 'subscribe', 'email'],
  },
  {
    name: 'EventCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Card for displaying an event with title, description, date, and image.',
    importPath: 'Molecules/CardsGroup/EventCard',
    propsFile: 'Molecules/CardsGroup/EventCard/EventCard.interface.tsx',
    tags: ['event', 'card', 'date', 'calendar'],
  },
  {
    name: 'FeatureCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Icon + title + description feature highlight card.',
    importPath: 'Molecules/CardsGroup/FeatureCard',
    propsFile: 'Molecules/CardsGroup/FeatureCard/FeatureCard.interface.tsx',
    tags: ['feature', 'card', 'icon', 'highlight'],
  },
  {
    name: 'JobCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Job listing card with title, company, description, location, and salary.',
    importPath: 'Molecules/CardsGroup/JobCard',
    propsFile: 'Molecules/CardsGroup/JobCard/JobCard.interface.tsx',
    tags: ['job', 'card', 'listing', 'career'],
  },
  {
    name: 'NotificationCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Small notification card with icon, title, and message.',
    importPath: 'Molecules/CardsGroup/NotificationCard',
    propsFile: 'Molecules/CardsGroup/NotificationCard/NotificationCard.interface.tsx',
    tags: ['notification', 'card', 'alert', 'message'],
  },
  {
    name: 'PricingCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Pricing plan card with title, description, price, features list, and CTA button.',
    importPath: 'Molecules/CardsGroup/PricingCard',
    propsFile: 'Molecules/CardsGroup/PricingCard/PricingCard.interface.tsx',
    tags: ['pricing', 'card', 'plan', 'subscription'],
  },
  {
    name: 'ProductCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'E-commerce product card with image, name, price, and add-to-cart handler.',
    importPath: 'Molecules/CardsGroup/ProductCard',
    propsFile: 'Molecules/CardsGroup/ProductCard/ProductCard.interface.tsx',
    tags: ['product', 'card', 'ecommerce', 'shop'],
  },
  {
    name: 'ProductCardWithRating',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Product card extended with star rating and review count.',
    importPath: 'Molecules/CardsGroup/ProductCardWithRating',
    propsFile: 'Molecules/CardsGroup/ProductCardWithRating/ProductCardWithRating.interface.tsx',
    tags: ['product', 'card', 'rating', 'review', 'ecommerce'],
  },
  {
    name: 'ProfileCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'User profile card with cover image, profile picture, name, and title.',
    importPath: 'Molecules/CardsGroup/ProfileCard',
    propsFile: 'Molecules/CardsGroup/ProfileCard/ProfileCard.interface.tsx',
    tags: ['profile', 'card', 'user', 'avatar'],
  },
  {
    name: 'SocialPostCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Social media post card with user, timestamp, content, likes, and comments.',
    importPath: 'Molecules/CardsGroup/SocialPostCard',
    propsFile: 'Molecules/CardsGroup/SocialPostCard/SocialPostCard.interface.tsx',
    tags: ['social', 'post', 'card', 'feed'],
  },
  {
    name: 'StatsCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Metric/statistics card with title, value, and last-updated info.',
    importPath: 'Molecules/CardsGroup/StatsCard',
    propsFile: 'Molecules/CardsGroup/StatsCard/StatsCard.interface.tsx',
    tags: ['stats', 'card', 'metric', 'dashboard'],
  },
  {
    name: 'TeamMemberCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Team member profile card with name, role, image, and social links.',
    importPath: 'Molecules/CardsGroup/TeamMemberCard',
    propsFile: 'Molecules/CardsGroup/TeamMemberCard/TeamMemberCard.interface.tsx',
    tags: ['team', 'member', 'card', 'profile'],
  },
  {
    name: 'TestimonialCard',
    category: 'Molecules',
    subcategory: 'Cards',
    description: 'Customer testimonial card with quote text, image, name, and position.',
    importPath: 'Molecules/CardsGroup/TestimonialCard',
    propsFile: 'Molecules/CardsGroup/TestimonialCard/TestimonialCard.interface.tsx',
    tags: ['testimonial', 'card', 'review', 'quote'],
  },
  // Organisms
  {
    name: 'ContactInformation',
    category: 'Organisms',
    description: 'Contact info display block with phone, email, and address sections.',
    importPath: 'Organisms/ContactInformation',
    tags: ['contact', 'info', 'address', 'phone', 'email'],
  },
  {
    name: 'ContactForm',
    category: 'Organisms',
    description: 'Full contact form page section with FormHandler integration.',
    importPath: 'Organisms/ContactUsSection',
    tags: ['contact', 'form', 'page', 'section'],
  },
  {
    name: 'DisplayMap',
    category: 'Organisms',
    description: 'Section combining an embedded map iframe with a contact form.',
    importPath: 'Organisms/DisplayMap',
    tags: ['map', 'location', 'contact', 'embed'],
  },
  {
    name: 'FormHandler',
    category: 'Organisms',
    description: 'Dynamic form builder supporting input, textarea, checkbox, and select fields with validation.',
    importPath: 'Organisms/FormHandler',
    tags: ['form', 'handler', 'builder', 'validation', 'dynamic'],
  },
  {
    name: 'HeroBanner',
    category: 'Organisms',
    description: 'Full-width hero with background image carousel, overlay, heading, and CTA button.',
    importPath: 'Organisms/Hero',
    tags: ['hero', 'banner', 'carousel', 'landing'],
  },
  {
    name: 'MegaMenu',
    category: 'Organisms',
    description: 'Top navigation bar with logo, mega-menu columns, search, and cart/auth elements.',
    importPath: 'Organisms/NavBarGroup',
    tags: ['navbar', 'navigation', 'mega-menu', 'header'],
  },
  {
    name: 'Section',
    category: 'Organisms',
    description: 'Generic page section wrapper with heading, subheading, and configurable border/alignment.',
    importPath: 'Organisms/Section',
    tags: ['section', 'layout', 'wrapper', 'container'],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function readPropsFile(relativePath: string): string | null {
  if (!relativePath) return null;
  const fullPath = join(COMPONENTS_ROOT, relativePath);
  if (!existsSync(fullPath)) return null;
  try {
    return readFileSync(fullPath, 'utf-8');
  } catch {
    return null;
  }
}

function findComponent(nameOrAlias: string): ComponentEntry | undefined {
  const normalized = nameOrAlias.toLowerCase().replace(/[\s_-]/g, '');
  return COMPONENT_CATALOG.find(
    (c) =>
      c.name.toLowerCase().replace(/[\s_-]/g, '') === normalized ||
      c.name.toLowerCase() === nameOrAlias.toLowerCase()
  );
}

// ─── MCP Server ───────────────────────────────────────────────────────────────

const server = new McpServer({
  name: 'smart-uds-mcp',
  version: '1.0.0',
});

// Tool: list_components
server.tool(
  'list_components',
  'List all available Smart UDS Atoms components, optionally filtered by category.',
  {
    category: z
      .enum(['all', 'Atoms', 'Molecules', 'Organisms'])
      .optional()
      .default('all')
      .describe("Filter by category: 'Atoms', 'Molecules', or 'Organisms'. Defaults to 'all'."),
  },
  async ({ category }) => {
    const filtered =
      category === 'all'
        ? COMPONENT_CATALOG
        : COMPONENT_CATALOG.filter((c) => c.category === category);

    const grouped: Record<string, ComponentEntry[]> = {};
    for (const comp of filtered) {
      const key = comp.subcategory ? `${comp.category} / ${comp.subcategory}` : comp.category;
      (grouped[key] ??= []).push(comp);
    }

    const lines: string[] = [`# Smart UDS Atoms – Components (${filtered.length} total)\n`];
    for (const [group, comps] of Object.entries(grouped)) {
      lines.push(`## ${group}`);
      for (const c of comps) {
        lines.push(`- **${c.name}** — ${c.description}`);
      }
      lines.push('');
    }

    return { content: [{ type: 'text', text: lines.join('\n') }] };
  }
);

// Tool: get_component_info
server.tool(
  'get_component_info',
  'Get detailed props/interface and usage information for a specific Smart UDS Atoms component.',
  {
    name: z.string().describe('The component name, e.g. "Button", "Alert", "Table".'),
  },
  async ({ name }) => {
    const comp = findComponent(name);
    if (!comp) {
      const suggestions = COMPONENT_CATALOG.filter((c) =>
        c.name.toLowerCase().includes(name.toLowerCase())
      )
        .map((c) => c.name)
        .slice(0, 5);
      const hint =
        suggestions.length > 0 ? `\n\nDid you mean: ${suggestions.join(', ')}?` : '';
      return {
        content: [
          {
            type: 'text',
            text: `Component "${name}" not found.${hint}\n\nUse list_components to see all available components.`,
          },
        ],
        isError: true,
      };
    }

    const propsSource = comp.propsFile ? readPropsFile(comp.propsFile) : null;

    const lines: string[] = [
      `# ${comp.name}`,
      '',
      `**Category:** ${comp.subcategory ? `${comp.category} / ${comp.subcategory}` : comp.category}`,
      `**Tags:** ${comp.tags.join(', ')}`,
      '',
      `## Description`,
      comp.description,
      '',
      `## Import`,
      '```tsx',
      `import { ${comp.name} } from '@devprakashduve/atomic-uds-next-app';`,
      '```',
      '',
    ];

    if (propsSource) {
      lines.push('## Props Interface');
      lines.push('```typescript');
      lines.push(propsSource.trim());
      lines.push('```');
    } else {
      lines.push('> Props interface file not found locally. Run `npm install @devprakashduve/atomic-uds-next-app` to get full type definitions.');
    }

    return { content: [{ type: 'text', text: lines.join('\n') }] };
  }
);

// Tool: search_components
server.tool(
  'search_components',
  'Search Smart UDS Atoms components by keyword (matches name, description, and tags).',
  {
    query: z.string().describe('Search keyword or phrase, e.g. "form", "card", "navigation".'),
  },
  async ({ query }) => {
    const q = query.toLowerCase();
    const matches = COMPONENT_CATALOG.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some((t) => t.includes(q)) ||
        c.category.toLowerCase().includes(q) ||
        (c.subcategory?.toLowerCase().includes(q) ?? false)
    );

    if (matches.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `No components found for "${query}". Try a different keyword or use list_components to browse everything.`,
          },
        ],
      };
    }

    const lines = [
      `# Search results for "${query}" (${matches.length} found)\n`,
      ...matches.map(
        (c) =>
          `- **${c.name}** [${c.category}${c.subcategory ? '/' + c.subcategory : ''}] — ${c.description}`
      ),
    ];

    return { content: [{ type: 'text', text: lines.join('\n') }] };
  }
);

// Tool: get_installation_guide
server.tool(
  'get_installation_guide',
  'Get the full installation and setup instructions for the Smart UDS Atoms component library.',
  {},
  async () => {
    const guide = `# Smart UDS Atoms – Installation Guide

## 1. Install the package

\`\`\`bash
npm install @devprakashduve/atomic-uds-next-app
\`\`\`

## 2. Configure Tailwind CSS

Add the library to your \`tailwind.config.ts\` content array so Tailwind can scan its class names:

\`\`\`typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './node_modules/@devprakashduve/atomic-uds-next-app/dist/**/*.{js,mjs}',
  ],
  theme: {
    extend: {
      colors: {
        // Dark-pink / white palette used by the library
        primary: {
          DEFAULT: '#e91e8c',
          50: '#fdf2f8',
          100: '#fce7f3',
          500: '#e91e8c',
          600: '#db2777',
          700: '#be185d',
        },
      },
      borderRadius: {
        DEFAULT: '0.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
\`\`\`

## 3. Wrap your app with ThemeProvider (optional but recommended)

In your root layout (\`app/layout.tsx\`):

\`\`\`tsx
import { ThemeProvider } from '@devprakashduve/atomic-uds-next-app';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider defaultTheme="light" storageKey="uds-theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
\`\`\`

## 4. Use components

\`\`\`tsx
import { Button, Alert, Input } from '@devprakashduve/atomic-uds-next-app';

export default function Page() {
  return (
    <div>
      <Alert type="success" message="Setup complete!" dismissible />
      <Input value="" name="email" type="email" label="Email" onChange={() => {}} />
      <Button variant="pill" size="md">Get started</Button>
    </div>
  );
}
\`\`\`

## Requirements

- React 19+
- Next.js 15+
- Tailwind CSS v3+
- TypeScript (recommended)

## Resources

- npm: https://www.npmjs.com/package/@devprakashduve/atomic-uds-next-app
- GitHub: https://github.com/devprakashduve/smart-uds-atoms-nextjs-typescript
`;

    return { content: [{ type: 'text', text: guide }] };
  }
);

// Tool: generate_usage_example
server.tool(
  'generate_usage_example',
  'Generate a ready-to-use TSX code snippet for a Smart UDS Atoms component.',
  {
    name: z.string().describe('The component name, e.g. "Button", "Table", "ToastNotification".'),
  },
  async ({ name }) => {
    const comp = findComponent(name);
    if (!comp) {
      return {
        content: [{ type: 'text', text: `Component "${name}" not found. Use list_components to browse.` }],
        isError: true,
      };
    }

    // Read props to provide a contextual example
    const propsSource = comp.propsFile ? readPropsFile(comp.propsFile) : '';

    const examples: Record<string, string> = {
      Button: `import { Button } from '@devprakashduve/atomic-uds-next-app';

export default function Example() {
  return (
    <div className="flex gap-4">
      <Button variant="default" size="md" onClick={() => alert('clicked!')}>
        Click me
      </Button>
      <Button variant="outline" size="md">Outline</Button>
      <Button variant="pill" size="lg" loading>Loading…</Button>
      <Button variant="link" href="/about">About page</Button>
    </div>
  );
}`,

      Input: `import { useState } from 'react';
import { Input } from '@devprakashduve/atomic-uds-next-app';

export default function Example() {
  const [email, setEmail] = useState('');

  return (
    <Input
      name="email"
      type="email"
      label="Email address"
      placeholder="you@example.com"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      isRequired
      requiredErrorMessage="Email is required"
      validationErrorMessage="Please enter a valid email"
      size="md"
      isBorder
    />
  );
}`,

      Alert: `import { Alert } from '@devprakashduve/atomic-uds-next-app';

export default function Example() {
  return (
    <div className="space-y-4">
      <Alert type="success" message="Your changes have been saved." dismissible onClose={() => console.log('closed')} />
      <Alert type="error"   message="Something went wrong. Please try again." />
      <Alert type="warning" message="Your session is about to expire." />
      <Alert type="info"    message="A new version is available." dismissible />
    </div>
  );
}`,

      Table: `import { useState } from 'react';
import { Table } from '@devprakashduve/atomic-uds-next-app';

interface User { id: number; name: string; email: string; role: string; }

const DATA: User[] = [
  { id: 1, name: 'Alice', email: 'alice@example.com', role: 'Admin' },
  { id: 2, name: 'Bob',   email: 'bob@example.com',   role: 'Editor' },
  { id: 3, name: 'Carol', email: 'carol@example.com', role: 'Viewer' },
];

export default function Example() {
  const [page, setPage] = useState(1);

  return (
    <Table<User>
      data={DATA}
      columns={[
        { key: 'name',  header: 'Name',  sortable: true },
        { key: 'email', header: 'Email' },
        { key: 'role',  header: 'Role',  sortable: true },
      ]}
      currentPage={page}
      pageSize={10}
      onPageChange={setPage}
      onRowClick={(row) => console.log(row)}
      defaultSort={{ key: 'name', direction: 'asc' }}
    />
  );
}`,

      ModalDialogs: `import { useState } from 'react';
import { Button, ModalDialogs } from '@devprakashduve/atomic-uds-next-app';

export default function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <ModalDialogs
        isOpen={open}
        title="Confirm deletion"
        message="Are you sure you want to delete this item? This cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={() => { console.log('confirmed'); setOpen(false); }}
        onClose={() => setOpen(false)}
        usePortal
      />
    </>
  );
}`,

      ToastNotification: `import { useState } from 'react';
import { Button, ToastNotification } from '@devprakashduve/atomic-uds-next-app';

export default function Example() {
  const [show, setShow] = useState(false);

  return (
    <>
      <Button onClick={() => setShow(true)}>Show toast</Button>
      {show && (
        <ToastNotification
          message="Profile updated successfully!"
          type="success"
          position="bottom-right"
          duration={3000}
          onClose={() => setShow(false)}
        />
      )}
    </>
  );
}`,

      Avatar: `import { Avatar } from '@devprakashduve/atomic-uds-next-app';

export default function Example() {
  return (
    <div className="flex items-center gap-4">
      <Avatar src="/images/user.jpg" alt="Alice" size="lg" status="online" />
      <Avatar initials="AB" size="md" status="busy" />
      <Avatar src="/images/user2.jpg" alt="Bob" size="sm" notification={3} />
    </div>
  );
}`,

      Tabs: `import { Tabs } from '@devprakashduve/atomic-uds-next-app';

const TABS = [
  { id: 'overview', label: 'Overview',  content: <p>Overview content here.</p> },
  { id: 'details',  label: 'Details',   content: <p>Detailed information here.</p> },
  { id: 'history',  label: 'History',   content: <p>Historical data here.</p> },
  { id: 'disabled', label: 'Disabled',  content: <p>Not shown.</p>, disabled: true },
];

export default function Example() {
  return (
    <Tabs
      tabs={TABS}
      defaultActiveTab="overview"
      onTabChange={(id) => console.log('active tab:', id)}
    />
  );
}`,

      Accordion: `import { Accordion } from '@devprakashduve/atomic-uds-next-app';

const ITEMS = [
  { id: '1', title: 'What is Smart UDS Atoms?', content: 'A reusable UI component library for Next.js.' },
  { id: '2', title: 'How do I install it?',      content: 'Run npm install @devprakashduve/atomic-uds-next-app.' },
  { id: '3', title: 'Does it support dark mode?', content: 'Yes, via the ThemeProvider component.' },
];

export default function Example() {
  return (
    <Accordion
      items={ITEMS}
      variant="filled"
      allowMultiple={false}
      isRounded
    />
  );
}`,

      SearchBar: `import { useState } from 'react';
import { SearchBar } from '@devprakashduve/atomic-uds-next-app';

const DATA = [
  { name: 'Button',  href: '/components/button' },
  { name: 'Avatar',  href: '/components/avatar' },
  { name: 'Table',   href: '/components/table' },
];

export default function Example() {
  const [query, setQuery] = useState('');

  return (
    <SearchBar
      value={query}
      placeholder="Search components…"
      data={DATA}
      onChange={(val) => setQuery(val)}
      onSearch={(val) => console.log('search:', val)}
      noResultText="No components found"
    />
  );
}`,
    };

    const snippet =
      examples[comp.name] ??
      `import { ${comp.name} } from '@devprakashduve/atomic-uds-next-app';

// ${comp.description}
//
// Props reference:
${propsSource ? propsSource.split('\n').map((l) => `// ${l}`).join('\n') : '// (run get_component_info for the full props interface)'}

export default function Example() {
  return (
    <${comp.name}
      // Add props here – use get_component_info to see all available props
    />
  );
}`;

    return {
      content: [
        {
          type: 'text',
          text: `# ${comp.name} – Usage Example\n\n\`\`\`tsx\n${snippet}\n\`\`\``,
        },
      ],
    };
  }
);

// Tool: get_tailwind_config
server.tool(
  'get_tailwind_config',
  'Return the recommended Tailwind CSS configuration for using Smart UDS Atoms in a Next.js project.',
  {},
  async () => {
    const config = `// tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    // Include the library so Tailwind picks up its class names
    './node_modules/@devprakashduve/atomic-uds-next-app/dist/**/*.{js,mjs}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary palette (dark-pink / white) expected by Smart UDS Atoms
        primary: {
          50:  '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          300: '#f9a8d4',
          400: '#f472b6',
          500: '#e91e8c',
          600: '#db2777',
          700: '#be185d',
          800: '#9d174d',
          900: '#831843',
        },
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        sm: '0.25rem',
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
      },
    },
  },
  plugins: [],
};

export default config;
`;
    return { content: [{ type: 'text', text: `\`\`\`typescript\n${config}\`\`\`` }] };
  }
);

// ─── Start ────────────────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Smart UDS MCP server running on stdio');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
