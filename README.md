# 📝 Contract Management Platform

A modern, frontend-based **Contract Management Platform** built with React, TypeScript, and cutting-edge tooling. Create reusable contract templates (Blueprints), generate contracts from them, and manage contracts through their complete lifecycle—all with a beautiful, responsive UI.

![React](https://img.shields.io/badge/React-19.2.0-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7.2.4-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1.18-06B6D4?logo=tailwindcss)
![Zustand](https://img.shields.io/badge/Zustand-5.0.10-000?logo=npm)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Usage Guide](#-usage-guide)
- [Architecture](#-architecture)
- [API Reference](#-api-reference)
- [Data Persistence](#-data-persistence)

---

## ✨ Features

### 🔷 Blueprint Management
Create reusable contract templates with customizable fields:

| Field Type | Description |
|------------|-------------|
| **Text** | Free-form text input for names, addresses, etc. |
| **Date** | Date picker for deadlines, signing dates |
| **Signature** | Canvas-based signature capture |
| **Checkbox** | Boolean toggle for agreements, confirmations |

**Additional capabilities:**
- ✅ Set field positioning (X, Y coordinates) for layout control
- ✅ Mark fields as required or optional
- ✅ Add placeholders and descriptions
- ✅ Full CRUD operations (Create, Read, Update, Delete)

### 📄 Contract Management
- Generate contracts from existing blueprints
- Fill in dynamic field values based on template
- Draw signatures directly in the browser
- Track contracts through their entire lifecycle
- View detailed contract history and timestamps

### 🔄 Contract Lifecycle (Finite State Machine)

Contracts follow a **controlled state machine** with 6 states:

```
┌─────────┐     ┌──────────┐     ┌──────┐     ┌────────┐     ┌────────┐
│ CREATED │ ──▶ │ APPROVED │ ──▶ │ SENT │ ──▶ │ SIGNED │ ──▶ │ LOCKED │
└────┬────┘     └────┬─────┘     └───┬──┘     └────────┘     └────────┘
     │               │               │
     ▼               ▼               ▼
┌─────────┐     ┌─────────┐     ┌─────────┐
│ REVOKED │     │ REVOKED │     │ REVOKED │
└─────────┘     └─────────┘     └─────────┘
```

| Status | Description | Editable | Next Actions |
|--------|-------------|----------|--------------|
| **CREATED** | Initial state after creation | ✅ Yes | Approve, Revoke |
| **APPROVED** | Contract approved, ready to send | ❌ No | Send, Revoke |
| **SENT** | Contract sent for signing | ❌ No | Sign, Revoke |
| **SIGNED** | Contract has been signed | ❌ No | Lock |
| **LOCKED** | Complete and immutable (terminal) | ❌ No | None |
| **REVOKED** | Cancelled (terminal) | ❌ No | None |

### 📊 Dashboard
- **Table view** displaying all contracts
- **Filter by status groups:**
  - 🟢 **All** — All contracts
  - 🔵 **Active** — CREATED, APPROVED
  - 🟡 **Pending** — SENT
  - 🟣 **Signed** — SIGNED, LOCKED
- **Visual status timeline** showing contract progress
- **Quick action buttons** based on current state

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| [**React**](https://react.dev/) | 19.2.0 | UI Framework — Latest stable with improved performance |
| [**TypeScript**](https://www.typescriptlang.org/) | 5.9.3 | Type Safety — Strict mode enabled for maximum safety |
| [**Vite**](https://vite.dev/) | 7.2.4 | Build Tool — Lightning-fast HMR and native ESM |
| [**Zustand**](https://zustand-demo.pmnd.rs/) | 5.0.10 | State Management — Lightweight, TypeScript-first |
| [**Tailwind CSS**](https://tailwindcss.com/) | 4.1.18 | Styling — Utility-first CSS framework |
| [**React Hook Form**](https://react-hook-form.com/) | 7.71.1 | Form Handling — Performant with minimal re-renders |
| [**date-fns**](https://date-fns.org/) | 4.1.0 | Date Utilities — Lightweight, tree-shakeable |
| [**uuid**](https://github.com/uuidjs/uuid) | 13.0.0 | ID Generation — RFC-compliant unique identifiers |

### Why These Choices?

| Decision | Reasoning |
|----------|-----------|
| **Zustand over Redux** | Simpler API, zero boilerplate, built-in TypeScript support |
| **Tailwind over CSS-in-JS** | Faster development, consistent design tokens, excellent Vite integration |
| **React Hook Form over Formik** | Better performance (uncontrolled inputs), smaller bundle |
| **Vite over Webpack** | 10x faster HMR, native ESM, simpler configuration |

---

## 📁 Project Structure

```
eurusys/
├── 📄 index.html              # HTML entry point
├── 📄 package.json            # Dependencies and scripts
├── 📄 vite.config.ts          # Vite configuration
├── 📄 tsconfig.json           # TypeScript configuration
├── 📄 eslint.config.js        # ESLint configuration
│
├── 📁 public/                 # Static assets
│
└── 📁 src/
    ├── 📄 main.tsx            # Application entry point
    ├── 📄 App.tsx             # Root component with navigation
    ├── 📄 index.css           # Global styles & Tailwind imports
    │
    ├── 📁 domain/             # 🧠 Business Logic Layer
    │   ├── types.ts           # Core types: Blueprint, Contract, FieldTypes
    │   ├── lifecycle.ts       # Contract state machine & transitions
    │   └── index.ts           # Domain exports
    │
    ├── 📁 stores/             # 💾 State Management Layer
    │   ├── blueprintStore.ts  # Blueprint CRUD operations
    │   ├── contractStore.ts   # Contract CRUD + lifecycle
    │   ├── storage.ts         # localStorage persistence
    │   └── index.ts           # Store exports
    │
    ├── 📁 components/         # 🎨 UI Components
    │   │
    │   ├── 📁 ui/             # Reusable Base Components
    │   │   ├── Button.tsx     # Primary, secondary, danger variants
    │   │   ├── Input.tsx      # Text input with label & error
    │   │   ├── Select.tsx     # Dropdown select
    │   │   ├── TextArea.tsx   # Multi-line text input
    │   │   ├── Checkbox.tsx   # Toggle checkbox
    │   │   ├── Card.tsx       # Card container components
    │   │   ├── Modal.tsx      # Dialog/modal overlay
    │   │   ├── Badge.tsx      # Status badges
    │   │   ├── EmptyState.tsx # Empty list placeholder
    │   │   ├── SignatureField.tsx # Canvas signature capture
    │   │   └── index.ts
    │   │
    │   ├── 📁 blueprints/     # Blueprint Feature Components
    │   │   ├── BlueprintCard.tsx
    │   │   ├── BlueprintForm.tsx
    │   │   ├── BlueprintList.tsx
    │   │   └── index.ts
    │   │
    │   ├── 📁 contracts/      # Contract Feature Components
    │   │   ├── ContractCard.tsx
    │   │   ├── ContractForm.tsx
    │   │   ├── ContractList.tsx
    │   │   ├── ContractTable.tsx   # Table view with filtering
    │   │   ├── ContractActions.tsx # Lifecycle action buttons
    │   │   ├── StatusBadge.tsx     # Status badge + timeline
    │   │   └── index.ts
    │   │
    │   ├── 📁 layout/         # Layout Components
    │   │   ├── Layout.tsx     # Main app layout with nav
    │   │   └── index.ts
    │   │
    │   └── index.ts           # Component exports
    │
    └── 📁 pages/              # 📄 Page Components
        ├── BlueprintsPage.tsx # Blueprint management
        ├── ContractsPage.tsx  # Contract management
        └── index.ts
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.0 or higher
- **npm** 9.0 or higher

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/eurusys.git

# 2. Navigate to project directory
cd eurusys

# 3. Install dependencies
npm install

# 4. Start development server
npm run dev
```

The application will be available at **http://localhost:5173**

### Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| **Dev** | `npm run dev` | Start development server with HMR |
| **Build** | `npm run build` | Build for production |
| **Preview** | `npm run preview` | Preview production build locally |
| **Lint** | `npm run lint` | Run ESLint for code quality |

---

## 🎯 Usage Guide

### Creating a Blueprint

1. Navigate to the **Blueprints** tab
2. Click **+ Create Blueprint**
3. Fill in:
   - **Name** — Blueprint title
   - **Description** — Brief description
4. Add fields using **+ Add Field**:
   - **Name** — Field label
   - **Type** — Text, Date, Signature, or Checkbox
   - **Position X/Y** — Layout coordinates
   - **Required** — Toggle if mandatory
   - **Placeholder** — Helper text (optional)
5. Click **Create Blueprint**

### Creating a Contract

1. Navigate to the **Contracts** tab
2. Click **+ Create Contract**
3. Enter a **Contract Name**
4. Select a **Blueprint** from the dropdown
5. Fill in all field values:
   - For **Signature** fields, draw directly on the canvas
6. Click **Create Contract**

### Managing Contract Lifecycle

Use the action buttons to progress contracts:

```
┌──────────────────────────────────────────────────────────┐
│  CREATED   →  [Approve] [Revoke] [Edit]                  │
│  APPROVED  →  [Send] [Revoke]                            │
│  SENT      →  [Sign] [Revoke]                            │
│  SIGNED    →  [Lock]                                     │
│  LOCKED    →  (No actions - terminal state)              │
│  REVOKED   →  (No actions - terminal state)              │
└──────────────────────────────────────────────────────────┘
```

### Filtering Contracts

Use the filter tabs above the table:

| Tab | Shows |
|-----|-------|
| **All** | All contracts |
| **Active** | CREATED, APPROVED |
| **Pending** | SENT |
| **Signed** | SIGNED, LOCKED |

---

## 🏗️ Architecture

### Design Principles

1. **Domain-Driven Design**
   - Business logic isolated in `domain/`
   - Types and lifecycle rules separate from UI
   - Easy to test and maintain

2. **Component Hierarchy**
   ```
   pages/          → Orchestrates features, handles page state
       ↓
   components/*    → Feature-specific UI (blueprints, contracts)
       ↓
   components/ui/  → Generic, reusable primitives (no business logic)
   ```

3. **State Machine Pattern**
   - Contract lifecycle enforces valid transitions only
   - Prevents invalid states at compile time
   - Each transition records timestamps

4. **Separation of Concerns**
   - **Domain** — Types, rules, validations
   - **Stores** — State management, persistence
   - **Components** — UI rendering
   - **Pages** — Composition and routing

---

## 📝 API Reference

### Blueprint Store

```typescript
// Create a new blueprint
createBlueprint(data: {
  name: string;
  description: string;
  fields: BlueprintField[];
}): Blueprint

// Update existing blueprint
updateBlueprint(id: string, data: Partial<Blueprint>): Blueprint | null

// Delete blueprint
deleteBlueprint(id: string): boolean

// Get single blueprint
getBlueprint(id: string): Blueprint | undefined
```

### Contract Store

```typescript
// CRUD Operations
createContract(data: {
  name: string;
  blueprint: Blueprint;
  initialValues?: ContractFieldValue[];
}): Contract

updateContract(id: string, fieldValues: ContractFieldValue[]): Contract | null
deleteContract(id: string): boolean
getContract(id: string): Contract | undefined

// Lifecycle Transitions
approve(id: string): Contract | null    // CREATED → APPROVED
send(id: string): Contract | null       // APPROVED → SENT
sign(id: string): Contract | null       // SENT → SIGNED
lock(id: string): Contract | null       // SIGNED → LOCKED
revoke(id: string): Contract | null     // Any (non-terminal) → REVOKED

// Filtering
getContractsByGroup(group: 'All' | 'Active' | 'Pending' | 'Signed'): Contract[]
```

### Type Definitions

```typescript
// Field types available in blueprints
type FieldType = 'text' | 'date' | 'signature' | 'checkbox';

// Contract lifecycle states
type ContractStatus = 
  | 'CREATED' 
  | 'APPROVED' 
  | 'SENT' 
  | 'SIGNED' 
  | 'LOCKED' 
  | 'REVOKED';

// Blueprint field definition
interface BlueprintField {
  id: string;
  name: string;
  type: FieldType;
  required: boolean;
  position: { x: number; y: number };
  placeholder?: string;
  description?: string;
}

// Contract field value
interface ContractFieldValue {
  fieldId: string;
  value: string | boolean | null;
}
```

---

## 💾 Data Persistence

Data is stored in **localStorage** for persistence across browser sessions:

| Key | Description |
|-----|-------------|
| `contract-platform-blueprints` | Array of all blueprints |
| `contract-platform-contracts` | Array of all contracts |

> ⚠️ **Note:** Data is local to the device/browser. Clearing browser data will remove all saved information.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — feel free to use it as a starting point for your own contract management solution.

---

<div align="center">

**Built with ❤️ using React, TypeScript, and Tailwind CSS**

</div>
