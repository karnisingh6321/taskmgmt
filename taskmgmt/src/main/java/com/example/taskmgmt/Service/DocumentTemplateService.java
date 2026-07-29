package com.example.taskmgmt.Service;

import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xslf.usermodel.XMLSlideShow;
import org.apache.poi.xslf.usermodel.XSLFSlide;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

/**
 * Service to create template documents for different file types
 * Creates proper document structures instead of empty files
 */
@Service
public class DocumentTemplateService {

    /**
     * Create a template document based on file type
     * 
     * @param fileType The file extension (.docx, .xlsx, .pptx, etc.)
     * @param fileName The document name
     * @return byte array of the template document
     * @throws IOException if template creation fails
     */
    public byte[] createTemplate(String fileType, String fileName) throws IOException {
        switch (fileType.toLowerCase()) {
            case ".docx":
                return createWordTemplate(fileName);
            case ".xlsx":
                return createExcelTemplate(fileName);
            case ".pptx":
                return createPowerPointTemplate(fileName);
            case ".odt":
                return createWordTemplate(fileName); // Use DOCX as fallback for ODT
            default:
                return createWordTemplate(fileName); // Default to Word
        }
    }

    /**
     * Create a Word document template
     */
    private byte[] createWordTemplate(String fileName) throws IOException {
        try (XWPFDocument document = new XWPFDocument()) {
            // Create a paragraph with initial text
            XWPFParagraph paragraph = document.createParagraph();
            XWPFRun run = paragraph.createRun();
            run.setText("New Document: " + fileName);
            run.setFontSize(12);
            run.setFontFamily("Calibri");
            
            // Add an empty paragraph for user to start typing
            XWPFParagraph emptyParagraph = document.createParagraph();
            XWPFRun emptyRun = emptyParagraph.createRun();
            emptyRun.setText("");
            
            // Convert to byte array
            try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                document.write(out);
                return out.toByteArray();
            }
        }
    }

    /**
     * Create an Excel spreadsheet template
     */
    private byte[] createExcelTemplate(String fileName) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook()) {
            // Create a sheet named "Sheet1"
            XSSFSheet sheet = workbook.createSheet("Sheet1");
            
            // Create header row
            var row = sheet.createRow(0);
            row.createCell(0).setCellValue("Column A");
            row.createCell(1).setCellValue("Column B");
            row.createCell(2).setCellValue("Column C");
            
            // Auto-size columns
            for (int i = 0; i < 3; i++) {
                sheet.autoSizeColumn(i);
            }
            
            // Convert to byte array
            try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                workbook.write(out);
                return out.toByteArray();
            }
        }
    }

    /**
     * Create a PowerPoint presentation template
     */
    private byte[] createPowerPointTemplate(String fileName) throws IOException {
        try (XMLSlideShow ppt = new XMLSlideShow()) {
            // Create a blank slide
            XSLFSlide slide = ppt.createSlide();
            
            // Note: Creating a title slide requires more complex layout setup
            // For now, we create a blank slide that Collabora can work with
            
            // Convert to byte array
            try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                ppt.write(out);
                return out.toByteArray();
            }
        }
    }

    /**
     * Check if file type is supported for template creation
     */
    public boolean isTemplateSupported(String fileType) {
        String type = fileType.toLowerCase();
        return type.equals(".docx") || 
               type.equals(".xlsx") || 
               type.equals(".pptx") ||
               type.equals(".odt");
    }
}
