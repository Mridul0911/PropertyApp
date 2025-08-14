import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { projectsAPI } from '../../services/api';
import ProjectForm from '../../components/Forms/ProjectForm';
import { Building, Plus, MapPin, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const Projects = () => {
  const { t } = useLanguage();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const response = await projectsAPI.getAll();
      setProjects(response.data.projects);
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast.error('Failed to fetch projects');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddProject = () => {
    setEditingProject(null);
    setShowForm(true);
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleFormSubmit = async (data) => {
    try {
      setFormLoading(true);
      if (editingProject) {
        await projectsAPI.update(editingProject._id, data);
        toast.success('Project updated successfully');
      } else {
        await projectsAPI.create(data);
        toast.success('Project added successfully');
      }
      setShowForm(false);
      fetchProjects();
    } catch (error) {
      console.error('Error saving project:', error);
      toast.error('Failed to save project');
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Planning':
        return 'bg-blue-100 text-blue-800';
      case 'Under Construction':
        return 'bg-yellow-100 text-yellow-800';
      case 'Ready to Move':
        return 'bg-green-100 text-green-800';
      case 'Completed':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-600">Manage your construction projects</p>
        </div>
        <button 
          onClick={handleAddProject}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div key={project._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                  <div className="flex items-center text-gray-600 text-sm mt-1">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{project.location.city}, {project.location.state}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Plots:</span>
                  <span className="text-sm font-medium">{project.totalPlotCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Available:</span>
                  <span className="text-sm font-medium">{project.availablePlotCount}</span>
                </div>
                {project.expectedCompletionDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Completion:</span>
                    <div className="flex items-center text-sm">
                      <Calendar className="h-3 w-3 mr-1" />
                      <span>{new Date(project.expectedCompletionDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
              </div>

              {project.description && (
                <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                  {project.description}
                </p>
              )}

              {project.amenities && project.amenities.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-gray-500 mb-1">Amenities:</p>
                  <div className="flex flex-wrap gap-1">
                    {project.amenities.slice(0, 3).map((amenity, index) => (
                      <span key={index} className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                        {amenity}
                      </span>
                    ))}
                    {project.amenities.length > 3 && (
                      <span className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                        +{project.amenities.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Building className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No projects</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by adding a new project.</p>
          <div className="mt-6">
            <button onClick={handleAddProject} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Add Project
            </button>
          </div>
        </div>
      )}

      {/* Project Form Modal */}
      {showForm && (
        <ProjectForm
          key={editingProject ? editingProject._id : 'new'}
          onSubmit={handleFormSubmit}
          onClose={() => setShowForm(false)}
          initialData={editingProject}
          isLoading={formLoading}
        />
      )}
    </div>
  );
};

export default Projects;