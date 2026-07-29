package com.example.taskmgmt.Controller;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.taskmgmt.Entity.Document;
import com.example.taskmgmt.Service.DocumentService;
import com.example.taskmgmt.Service.WopiService;
import com.example.taskmgmt.Service.PdfConversionService;

@RestController
@RequestMapping("/document")
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    @Autowired
    private WopiService wopiService;

    @Autowired
    private PdfConversionService pdfConversionService;

    @Value("${collabora.url:http://localhost:9980}")
    private String collaboraUrl;

    @Value("${server.url:http://localhost:8080}")
    private String serverUrl;

    // Create a new document
    @PostMapping("/project/{projectId}/create")
    public ResponseEntity<Document> createDocument(
            @PathVariable Long projectId,
            @RequestParam String fileName,
            @RequestParam(defaultValue = ".docx") String fileType) {
        try {
            Document document = documentService.createDocument(projectId, fileName, fileType);
            return ResponseEntity.ok(document);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Upload existing document
    @PostMapping("/project/{projectId}/upload")
    public ResponseEntity<Document> uploadDocument(
            @PathVariable Long projectId,
            @RequestParam("file") MultipartFile file) {
        try {
            Document document = documentService.uploadDocument(projectId, file);
            return ResponseEntity.ok(document);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get all documents for a project
    @GetMapping("/project/{projectId}")
    public Page<Document> getDocumentsByProject(
            @PathVariable Long projectId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return documentService.getDocumentsByProject(projectId, page, size);
    }

    // Get document by ID
    @GetMapping("/{id}")
    public ResponseEntity<Document> getDocumentById(@PathVariable Long id) {
        return documentService.getDocumentById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Delete document
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(@PathVariable Long id) {
        try {
            documentService.deleteDocument(id);
            return ResponseEntity.ok().build();
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get document content (for downloading)
    @GetMapping("/{id}/content")
    public ResponseEntity<byte[]> getDocumentContent(@PathVariable Long id) {
        try {
            Document document = documentService.getDocumentById(id)
                    .orElseThrow(() -> new RuntimeException("Document not found"));
            
            byte[] content = documentService.getDocumentContent(id);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", document.getFileName());
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(content);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Update document content (for saving from editor)
    @PutMapping("/{id}/content")
    public ResponseEntity<Void> updateDocumentContent(
            @PathVariable Long id,
            @RequestBody byte[] content) {
        try {
            documentService.updateDocumentContent(id, content);
            return ResponseEntity.ok().build();
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // Get Collabora editor URL for a document (WOPI protocol)
    @GetMapping("/{id}/editor-url")
    public ResponseEntity<Map<String, String>> getEditorUrl(@PathVariable Long id) {
        try {
            Document document = documentService.getDocumentById(id)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            // Generate WOPI access token
            String accessToken = wopiService.generateAccessToken(id, "user1"); // TODO: Replace with actual user ID

            // Build WOPI source URL
            String wopiSrc = serverUrl + "/wopi/files/" + id;

            // Build Collabora Online URL with WOPI protocol
            // Important: Only encode the WOPISrc parameter value, not the entire URL
            String encodedWopiSrc = URLEncoder.encode(wopiSrc, StandardCharsets.UTF_8);

            // Use the standard Collabora URL format
            // This works with most Collabora versions
            StringBuilder urlBuilder = new StringBuilder();
            urlBuilder.append(collaboraUrl);
            urlBuilder.append("/browser/dist/cool.html");
            urlBuilder.append("?");
            urlBuilder.append("WOPISrc=").append(encodedWopiSrc);
            urlBuilder.append("&");
            urlBuilder.append("access_token=").append(accessToken);

            String editorUrl = urlBuilder.toString();

            // Log the generated URL for debugging
            System.out.println("Generated Editor URL: " + editorUrl);
            System.out.println("WOPI Source: " + wopiSrc);
            System.out.println("Encoded WOPI Source: " + encodedWopiSrc);

            Map<String, String> response = new HashMap<>();
            response.put("editorUrl", editorUrl);
            response.put("documentName", document.getFileName());
            response.put("wopiSrc", wopiSrc);
            response.put("accessToken", accessToken);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Determine the Collabora action based on file extension
     */
    private String getActionForFileType(String fileType) {
        if (fileType == null) return "edit";

        String extension = fileType.toLowerCase();

        // Word documents
        if (extension.matches("\\.(docx?|odt|rtf)")) {
            return "edit";
        }
        // Spreadsheets
        if (extension.matches("\\.(xlsx?|ods|csv)")) {
            return "edit";
        }
        // Presentations
        if (extension.matches("\\.(pptx?|odp)")) {
            return "edit";
        }

        return "edit";
    }

    /**
     * Convert PDF to DOCX for editing
     * Endpoint: POST /document/{id}/convert-to-docx
     */
    @PostMapping("/{id}/convert-to-docx")
    public ResponseEntity<?> convertPdfToDocx(@PathVariable Long id) {
        try {
            // Get the PDF document
            Document pdfDocument = documentService.getDocumentById(id)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            // Validate it's a PDF
            if (!pdfConversionService.isPdf(pdfDocument.getFileType())) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Document is not a PDF"));
            }

            // Get PDF content
            byte[] pdfBytes = documentService.getDocumentContent(id);

            // Convert PDF to DOCX
            byte[] docxBytes = pdfConversionService.convertPdfToDocx(pdfBytes);

            // Generate new filename
            String docxFileName = pdfConversionService.generateDocxFileName(pdfDocument.getFileName());

            // Create new editable document
            Document docxDocument = documentService.createDocumentFromBytes(
                    pdfDocument.getProjectId().getId(),
                    docxFileName,
                    ".docx",
                    docxBytes
            );

            return ResponseEntity.ok(Map.of(
                    "message", "PDF converted to DOCX successfully",
                    "originalDocument", pdfDocument,
                    "convertedDocument", docxDocument
            ));

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to convert PDF: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error: " + e.getMessage()));
        }
    }
}
