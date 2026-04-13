# smart-uds-mcp

An MCP (Model Context Protocol) server that gives AI assistants full knowledge of the [Smart UDS Atoms](https://www.npmjs.com/package/@devprakashduve/atomic-uds-next-app) component library — a Next.js / TypeScript UI component library built with Tailwind CSS.

## What it does

Connect this server to any MCP-compatible AI client (Claude, Cursor, etc.) and the assistant gains four tools:

| Tool | Description |
|---|---|
| `list_components` | List all components, optionally filtered by category (`Atoms`, `Molecules`, `Organisms`) |
| `get_component_info` | Get props interface + import path for a specific component |
| `search_components` | Search by keyword across name, description, and tags |
| `get_installation_guide` | Full setup instructions for the library (install, Tailwind config, ThemeProvider) |

## Component catalog

**Atoms** — Avatar, Badge, Button, Checkbox, ColorPicker, CustomLink, Divider, Icon, Input, Label, List, Loader, Paragraph, ProgressBar, Quote, RadioButton, Select, SelectMenus, Slider, Spinner, Switch, Tag, TextArea, Tooltip, UDSImage, Video

**Molecules** — Accordion, Alert, Breadcrumb, FileUploader, FlyoutMenus, InfoBanner, ModalDialogs, Pagination, Rating, SearchBar, SmartCard, Stepper, Table, Tabs, ToastNotification, and 13 card variants (Blog, CTA, Event, Feature, Job, Notification, Pricing, Product, ProductWithRating, Profile, SocialPost, Stats, TeamMember, Testimonial)

**Organisms** — ContactForm, ContactInformation, DisplayMap, FormHandler, HeroBanner, MegaMenu, Section

## Requirements

- Node.js ≥ 18
- The `smart-uds-atoms-nextjs-typescript` library source must be located at `../smart-uds-atoms-nextjs-typescript` relative to the `dist/` output (for live props reading). Without it the server still works — it just omits the props interface from `get_component_info`.

## Installation

```bash
npm install
npm run build
```

## Usage with Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "smart-uds": {
      "command": "node",
      "args": ["/absolute/path/to/smart-uds-mcp/dist/index.js"]
    }
  }
}
```

## Usage with Claude Code (CLI)

```bash
claude mcp add smart-uds node /absolute/path/to/smart-uds-mcp/dist/index.js
```

## Development

```bash
npm run dev    # TypeScript watch mode
npm start      # Run compiled server
```

## Related

- npm package: [`@devprakashduve/atomic-uds-next-app`](https://www.npmjs.com/package/@devprakashduve/atomic-uds-next-app)
- MCP specification: [modelcontextprotocol.io](https://modelcontextprotocol.io)
