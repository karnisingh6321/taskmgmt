package com.example.taskmgmt.Service;

import java.io.PrintWriter;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Pageable;
import com.example.taskmgmt.Entity.Task;
import com.example.taskmgmt.Repository.TaskRepository;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;


    @Autowired
    private ProjectService projectService;

    public Page<Task> searchAllTasks(String search, Boolean status, int page, int size){
    Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
    return taskRepository.searchAllTasks(
        (search == null || search.isBlank()) ? null : search,
        status,
        pageable
    );
}
    public Optional<Task> getTaskById(Long id){
        return taskRepository.findById(id);
    }

    public Task createTask(Task task){
        Task savedTask = taskRepository.save(task);
        savedTask.setTaskCode("TSK-" + String.format("%03d", savedTask.getId()));
        Task againTask = taskRepository.save(savedTask);

        Long projectId = task.getProjectId().getId();
        updateProjectStatus(projectId);
        return againTask;
    }

    public void deleteTask(Long id){
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found"));

        Long projectId = task.getProjectId().getId();

        taskRepository.deleteById(id);

        updateProjectStatus(projectId); 
    }
    
    public Page<Task> getTasksByProjectId(Long projectId, int page, int size){
    Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
    return taskRepository.findByProjectId_Id(projectId, pageable);
}

    public Task updateTask(Task task){
       Task savedTask = taskRepository.save(task);

        updateProjectStatus(savedTask.getProjectId().getId()); 

        return savedTask;
    }

    public void updateProjectStatus(Long id){
        //Project project = projectRepository.getProjectById(id);
        boolean status = true;
        Page<Task> taskPage = taskRepository.findByProjectId_Id(id, Pageable.unpaged());
        List<Task> listOfTasks = taskPage.getContent();
        if(listOfTasks.isEmpty()){
            return;
        }
        for(Task tasks : listOfTasks) {
            if(tasks.isStatus() == false){
                status = false;
                projectService.updateProject(id, false);
                break;
            }
        }
        if(status == true) {
            projectService.updateProject(id, true);
        }
    }

    public Page<Task> searchTasksByProject(Long projectId, String search, Boolean status, int page, int size){
    Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
    return taskRepository.searchTasksByProject(
        projectId,
        (search == null || search.isBlank()) ? null : search,
        status,
        pageable
    );
}

public void exportAllTasksToCsv(String search, Boolean status, PrintWriter writer) {
    Page<Task> taskPage = taskRepository.searchAllTasks(
        (search == null || search.isBlank()) ? null : search,
        status,
        Pageable.unpaged()
    );
    writeTasksCsv(taskPage.getContent(), writer, true); // true = include Project column
}

public void exportProjectTasksToCsv(Long projectId, String search, Boolean status, PrintWriter writer) {
    Page<Task> taskPage = taskRepository.searchTasksByProject(
        projectId,
        (search == null || search.isBlank()) ? null : search,
        status,
        Pageable.unpaged()
    );
    writeTasksCsv(taskPage.getContent(), writer, false); // false = skip Project column, already scoped
}

private void writeTasksCsv(List<Task> tasks, PrintWriter writer, boolean includeProject) {
    DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    if (includeProject) {
        writer.println("Task Code,Project,Title,Description,Priority,Assigned To,Due Date,Status");
    } else {
        writer.println("Task Code,Title,Description,Priority,Assigned To,Due Date,Status");
    }

    for (Task t : tasks) {
        StringBuilder row = new StringBuilder();
        row.append(escapeCsv(t.getTaskCode())).append(",");

        if (includeProject) {
            row.append(escapeCsv(t.getProjectId() != null ? t.getProjectId().getProjectName() : "")).append(",");
        }

        row.append(escapeCsv(t.getTitle())).append(",")
           .append(escapeCsv(t.getDescription())).append(",")
           .append(escapeCsv(t.getPriority())).append(",")
           .append(escapeCsv(t.getAssignedTo())).append(",")
           .append(t.getDueDate() != null ? t.getDueDate().format(dateFormatter) : "").append(",")
           .append(t.isStatus() ? "Completed" : "Pending");

        writer.println(row);
    }
}

private String escapeCsv(String value) {
    if (value == null) return "";
    if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
    return value;
}

public List<Task> searchAllTasksList(String search, Boolean status){
    return taskRepository.searchAllTasks(search, status, Pageable.unpaged()).getContent();
}

}
