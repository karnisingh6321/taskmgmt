package com.example.taskmgmt.Service;

import java.io.PrintWriter;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Pageable;
import com.example.taskmgmt.Entity.Project;
import com.example.taskmgmt.Repository.ProjectRepository;

@Service
public class ProjectService {
    
    @Autowired
    private ProjectRepository projectRepository;

    public Page<Project> getAllProjects(int page, int size){
        return projectRepository.findAll(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id")));
    }

    public Optional<Project> getProjectById(Long id){
        return projectRepository.findById(id);
    }

    public Project createProject(Project project){
        Project savedProject =  projectRepository.save(project);
        savedProject.setProjectCode("PRJ-" + String.format("%03d", savedProject.getId()));
        return projectRepository.save(savedProject);
    }

    public void deleteProject(Long id){
        projectRepository.deleteById(id);
    }

    public Project updateProject(Long projectId, boolean status){
        Project project = projectRepository.findById(projectId).get();
        project.setStatus(status);
        return projectRepository.save(project);
    }
    
    public Page<Project> searchProjects(String search, Boolean status, int page, int size){
    Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
    return projectRepository.searchProjects(
        (search == null || search.isBlank()) ? null : search,
        status,
        pageable
    );
}

public Page<Project> searchProjects(String search, Boolean status){
    return projectRepository.searchProjects(search, status, Pageable.unpaged());
}

    public Project updateFullProject(Project project){
        return projectRepository.save(project);
    }


    public void exportProjectsToCsv(String search, Boolean status, PrintWriter writer) {
    Page<Project> projectPage = projectRepository.searchProjects(
        (search == null || search.isBlank()) ? null : search,
        status,
        Pageable.unpaged()
    );

    DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    writer.println("Project Code,Name,Description,Start Date,End Date,Status");

    for (Project p : projectPage.getContent()) {
        writer.println(
            escapeCsv(p.getProjectCode()) + "," +
            escapeCsv(p.getProjectName()) + "," +
            escapeCsv(p.getDescription()) + "," +
            (p.getStartDate() != null ? p.getStartDate().format(dateFormatter) : "") + "," +
            (p.getEndDate() != null ? p.getEndDate().format(dateFormatter) : "") + "," +
            (p.isStatus() ? "Completed" : "Pending")
        );
    }
}

    private String escapeCsv(String value) {
    if (value == null) return "";
    if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
    return value;
}




}
