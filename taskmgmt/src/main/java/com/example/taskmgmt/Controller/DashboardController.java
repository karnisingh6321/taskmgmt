package com.example.taskmgmt.Controller;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.taskmgmt.Entity.Project;
import com.example.taskmgmt.Entity.Task;
import com.example.taskmgmt.Service.ProjectService;
import com.example.taskmgmt.Service.TaskService;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.UnitValue;

import jakarta.servlet.http.HttpServletResponse;

@RestController
public class DashboardController {

    @Autowired
    private ProjectService projectService;

    @Autowired
    private TaskService taskService;

    @GetMapping("/dashboard/export-pdf")
    public void exportDashboardPdf(HttpServletResponse response) throws IOException {
        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "attachment; filename=\"dashboard-report.pdf\"");

        PdfWriter writer = new PdfWriter(response.getOutputStream());
        PdfDocument pdfDoc = new PdfDocument(writer);
        Document document = new Document(pdfDoc);

        document.add(new Paragraph("Dashboard Report").setBold().setFontSize(18));
        document.add(new Paragraph(" "));

        
        List<Project> completedProjects = projectService.searchProjects(null, true).getContent();
        List<Project> pendingProjects = projectService.searchProjects(null, false).getContent();
        List<Task> completedTasks = taskService.searchAllTasksList(null, true);
        List<Task> pendingTasks = taskService.searchAllTasksList(null, false);

        addProjectTable(document, "Completed Projects", completedProjects);
        addProjectTable(document, "Pending Projects", pendingProjects);
        addTaskTable(document, "Completed Tasks", completedTasks);
        addTaskTable(document, "Pending Tasks", pendingTasks);

        document.close();
    }

    private void addProjectTable(Document document, String title, List<Project> projects) {
        document.add(new Paragraph(title).setBold().setFontSize(14).setMarginTop(15));

        Table table = new Table(UnitValue.createPercentArray(new float[]{2, 3, 2, 2, 2}))
            .useAllAvailableWidth();

        addHeaderCell(table, "Code");
        addHeaderCell(table, "Name");
        addHeaderCell(table, "Start Date");
        addHeaderCell(table, "End Date");
        addHeaderCell(table, "Status");

        if (projects.isEmpty()) {
            table.addCell(new Cell(1, 5).add(new Paragraph("No records found.")));
        } else {
            for (Project p : projects) {
                table.addCell(new Cell().add(new Paragraph(safe(p.getProjectCode()))));
                table.addCell(new Cell().add(new Paragraph(safe(p.getProjectName()))));
                table.addCell(new Cell().add(new Paragraph(p.getStartDate() != null ? p.getStartDate().toLocalDate().toString() : "-")));
                table.addCell(new Cell().add(new Paragraph(p.getEndDate() != null ? p.getEndDate().toLocalDate().toString() : "-")));
                table.addCell(new Cell().add(new Paragraph(p.isStatus() ? "Completed" : "Pending")));
            }
        }

        document.add(table);
    }

    private void addTaskTable(Document document, String title, List<Task> tasks) {
        document.add(new Paragraph(title).setBold().setFontSize(14).setMarginTop(15));

        Table table = new Table(UnitValue.createPercentArray(new float[]{2, 2, 3, 2, 2}))
            .useAllAvailableWidth();

        addHeaderCell(table, "Code");
        addHeaderCell(table, "Project");
        addHeaderCell(table, "Title");
        addHeaderCell(table, "Due Date");
        addHeaderCell(table, "Status");

        if (tasks.isEmpty()) {
            table.addCell(new Cell(1, 5).add(new Paragraph("No records found.")));
        } else {
            for (Task t : tasks) {
                table.addCell(new Cell().add(new Paragraph(safe(t.getTaskCode()))));
                table.addCell(new Cell().add(new Paragraph(t.getProjectId() != null ? safe(t.getProjectId().getProjectName()) : "-")));
                table.addCell(new Cell().add(new Paragraph(safe(t.getTitle()))));
                table.addCell(new Cell().add(new Paragraph(t.getDueDate() != null ? t.getDueDate().toLocalDate().toString() : "-")));
                table.addCell(new Cell().add(new Paragraph(t.isStatus() ? "Completed" : "Pending")));
            }
        }

        document.add(table);
    }

    private void addHeaderCell(Table table, String text) {
        Cell cell = new Cell().add(new Paragraph(text).setBold());
        cell.setBackgroundColor(ColorConstants.LIGHT_GRAY);
        table.addHeaderCell(cell);
    }

    private String safe(String value) {
        return value != null ? value : "-";
    }
}
