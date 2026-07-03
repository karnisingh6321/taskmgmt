package com.example.taskmgmt.Controller;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.taskmgmt.Entity.Project;
import com.example.taskmgmt.Entity.Task;
import com.example.taskmgmt.Repository.TaskRepository;
import com.example.taskmgmt.Service.TaskService;

import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/task")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @Autowired
    private TaskRepository taskRepository;

    @GetMapping
    public Page<Task> getAllTasks(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return taskService.searchAllTasks(search, status, page, size);
    }

    @GetMapping("/{id}")
    public Optional<Task> getTaskById(@PathVariable Long id) {
        return taskService.getTaskById(id);
    }

    @DeleteMapping("/{id}")
    public void deleteTaskById(@PathVariable Long id) {
        taskService.deleteTask(id);
    }

    @PostMapping
    public Task createTask(@RequestBody Task task) {
        return taskService.createTask(task);
    }

    // @GetMapping("/{projectId}/tasks")
    // public Page<Task> getTasksByProjectId(
    //         @PathVariable Long projectId,
    //         @RequestParam(defaultValue = "0") int page,
    //         @RequestParam(defaultValue = "10") int size) {
    //     return taskService.getTasksByProjectId(projectId, page, size);
    // }

    @PutMapping("/{id}")
    public Task updateTask(@PathVariable Long id) {
        Task task = taskRepository.getTaskById(id);
        task.setStatus(true);
        return taskService.updateTask(task);
    }

    @PutMapping("/{id}/edit")
    public Task editTask(@PathVariable Long id, @RequestBody Task task) {
        task.setId(id);

        Task existingTask = taskRepository.getTaskById(id);
        task.setStatus(existingTask.isStatus());
        task.setTaskCode(existingTask.getTaskCode());
        return taskService.updateTask(task);
    }

    @GetMapping("/{projectId}/search")
    public Page<Task> searchTasksByProject(
            @PathVariable Long projectId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return taskService.searchTasksByProject(projectId, search, status, page, size);
    }

    @GetMapping("/export")
    public void exportAllTasksCsv(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean status,
            HttpServletResponse response) throws IOException {

        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"tasks.csv\"");

        taskService.exportAllTasksToCsv(search, status, response.getWriter());
    }

    
    @GetMapping("/{projectId}/export")
    public void exportProjectTasksCsv(
            @PathVariable Long projectId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean status,
            HttpServletResponse response) throws IOException {

        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"tasks.csv\"");

        taskService.exportProjectTasksToCsv(projectId, search, status, response.getWriter());
    }

}
