# BulkCode Studio - Bulk QR and Barcode Generator

BulkCode Studio is a professional-grade desktop application built with Electron, React, and TypeScript. It allows users to generate thousands of QR codes and Barcodes in seconds from Excel or CSV datasets.

## Features

-   **Batch Processing:** Generate thousands of codes from a single Excel/CSV file.
-   **Multi-Format Support:** Generate both QR Codes and various Barcode formats.
-   **Live Preview:** Real-time dynamic preview of styles, colors, and padding.
-   **Custom Styling:**
    -   Custom Foreground and Background colors.
    -   Transparent background support.
    -   Adjustable sizing and padding.
-   **Dynamic Naming:** Use spreadsheet column data to name output files automatically (e.g., ${Name}_QR.png).
-   **History Tracking:** Keep a log of all past exports with success/failure reports.
-   **Dark and Light Mode:** Fully responsive UI that adapts to your system theme.

## Screenshots

![Dashboard Screenshot](Screenshot%202026-05-07%20215539.png)

![Bulk Export Screenshot](Screenshot2png.png)

## Supported Formats

### Input Data
-   **Excel (.xlsx)**
-   **CSV (.csv)**

### Output Images
-   **Format:** PNG (High Quality)
-   **Transparency:** Supported

## Tech Stack

-   **Frontend:** React, Tailwind CSS, Shadcn UI, Framer Motion
-   **Runtime:** Electron
-   **Build Tool:** Vite
-   **Database:** SQLite (Better-SQLite3) for history and settings
-   **Language:** TypeScript

## How to Use

1.  **Import:** Upload your .xlsx or .csv file in the Bulk Export tab.
2.  **Map:** Select the column that contains the data for the codes.
3.  **Style:** Customize the look (colors, size, transparency).
4.  **Export:** Select a destination folder and click Generate All.

## Development

### Prerequisites
-   Node.js (v18+)
-   npm

### Setup
```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for Windows
npm run build:win
```

## License

Made in India by @getsettalk (https://github.com/getsettalk)
