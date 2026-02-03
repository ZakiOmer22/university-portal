"use client";

import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/leader/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Search,
  Filter,
  Users,
  UserPlus,
  UserMinus,
  Shuffle,
  Save,
  Download,
  Mail,
  Settings,
  Plus,
  Trash2,
  Eye,
  Edit3,
  Clock,
  BookOpen,
  Star,
  Target,
  AlertCircle,
  Loader2,
  RefreshCw,
  BarChart3,
  CheckCircle,
  XCircle
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";

interface Student {
  id: string;
  fullName: string;
  email: string;
  studentId: string;
  profilePicture?: string;
  skills: string[];
  grade: number;
  attendance: number;
  isSelected: boolean;
  currentGroup?: string;
  leadershipScore?: number;
  compatibilityScore?: number;
}

interface Project {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  requiredSkills: string[];
  maxGroupSize: number;
  minGroupSize: number;
  deadline?: string;
  status: "active" | "completed" | "draft";
}

interface Group {
  id: string;
  name: string;
  projectId: string;
  projectTitle: string;
  students: Student[];
  status: "draft" | "finalized" | "presenting" | "completed";
  created: string;
  performanceScore?: number;
  notes?: string;
}

interface DashboardUser {
  id: string;
  fullName: string;
  role: string;
  profilePicture?: string;
}

interface AutoAssignConfig {
  balanceSkills: boolean;
  balanceGrades: boolean;
  considerAttendance: boolean;
  considerLeadership: boolean;
  maxGroupSize: number;
  minGroupSize: number;
}

interface ApiStudentResponse {
  id: string;
  uid?: string;
  fullName: string | 'N/A';
  email: string | 'N/A';
  studentId: string | 'N/A';
  profilePicture?: string | 'N/A';
  photoURL?: string | 'N/A';
  skills: string[];
  major?: string | 'N/A';
  department?: string | 'N/A';
  grade: number;
  averageGrade?: number;
  attendance: number;
  attendancePercentage?: number;
  leadershipScore?: number;
}

interface ApiProjectResponse {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  requiredSkills: string[];
  maxGroupSize: number;
  minGroupSize: number;
  deadline?: string;
  status: "active" | "completed" | "draft";
}

interface ApiGroupStudent {
  id: string;
  fullName: string;
  email: string;
  studentId: string;
  profilePicture?: string;
  skills: string[];
  grade: number;
  attendance: number;
}

interface ApiGroupResponse {
  id: string;
  name: string;
  projectId: string;
  projectTitle: string;
  students: ApiGroupStudent[];
  status: "draft" | "finalized" | "presenting" | "completed";
  created: string;
  performanceScore?: number;
  notes?: string;
}

interface ApiResponse {
  success: boolean;
  students?: ApiStudentResponse[];
  projects?: ApiProjectResponse[];
  groups?: ApiGroupResponse[];
  error?: string;
  message?: string;
}
export default function GroupAssemblePage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [groupName, setGroupName] = useState("");
  const [activeTab, setActiveTab] = useState("students");
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [notes, setNotes] = useState("");
  const [autoAssignConfig, setAutoAssignConfig] = useState<AutoAssignConfig>({
    balanceSkills: true,
    balanceGrades: true,
    considerAttendance: true,
    considerLeadership: false,
    maxGroupSize: 4,
    minGroupSize: 2
  });
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add near other useState declarations
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    difficulty: 'intermediate' as Project['difficulty'],
    requiredSkills: [] as string[],
    skillInput: '',
    maxGroupSize: 4,
    minGroupSize: 2,
    deadline: '',
    status: 'active' as Project['status']
  });
  const [creatingProject, setCreatingProject] = useState(false);

  const renderCreateProjectModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Create New Project</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowProjectModal(false)}
            >
              ✕
            </Button>
          </CardTitle>
          <CardDescription>
            Add a new project for students to work on in groups
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => {
            e.preventDefault();
            handleCreateProject();
          }} className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="project-title">Project Title *</Label>
                <Input
                  id="project-title"
                  placeholder="e.g., E-commerce Platform Development"
                  value={newProject.title}
                  onChange={(e) => setNewProject(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="project-description">Description *</Label>
                <Textarea
                  id="project-description"
                  placeholder="Describe the project objectives, requirements, and expected outcomes..."
                  value={newProject.description}
                  onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="project-difficulty">Difficulty Level *</Label>
                  <select
                    id="project-difficulty"
                    className="w-full px-3 py-2 border rounded-lg bg-background"
                    value={newProject.difficulty}
                    onChange={(e) => setNewProject(prev => ({ ...prev, difficulty: e.target.value as Project['difficulty'] }))}
                    required
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="project-status">Status *</Label>
                  <select
                    id="project-status"
                    className="w-full px-3 py-2 border rounded-lg bg-background"
                    value={newProject.status}
                    onChange={(e) => setNewProject(prev => ({ ...prev, status: e.target.value as Project['status'] }))}
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="min-group-size">Minimum Group Size *</Label>
                  <Input
                    id="min-group-size"
                    type="number"
                    min="1"
                    max="10"
                    value={newProject.minGroupSize}
                    onChange={(e) => setNewProject(prev => ({ ...prev, minGroupSize: parseInt(e.target.value) }))}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="max-group-size">Maximum Group Size *</Label>
                  <Input
                    id="max-group-size"
                    type="number"
                    min={newProject.minGroupSize}
                    max="20"
                    value={newProject.maxGroupSize}
                    onChange={(e) => setNewProject(prev => ({ ...prev, maxGroupSize: parseInt(e.target.value) }))}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="project-deadline">Deadline (Optional)</Label>
                <Input
                  id="project-deadline"
                  type="date"
                  value={newProject.deadline}
                  onChange={(e) => setNewProject(prev => ({ ...prev, deadline: e.target.value }))}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <Label htmlFor="project-skills">Required Skills *</Label>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      id="project-skills"
                      placeholder="e.g., React, Python, UI/UX Design"
                      value={newProject.skillInput}
                      onChange={(e) => setNewProject(prev => ({ ...prev, skillInput: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newProject.skillInput.trim()) {
                          e.preventDefault();
                          setNewProject(prev => ({
                            ...prev,
                            requiredSkills: [...prev.requiredSkills, prev.skillInput.trim()],
                            skillInput: ''
                          }));
                        }
                      }}
                    />
                    <Button
                      type="button"
                      onClick={() => {
                        if (newProject.skillInput.trim()) {
                          setNewProject(prev => ({
                            ...prev,
                            requiredSkills: [...prev.requiredSkills, prev.skillInput.trim()],
                            skillInput: ''
                          }));
                        }
                      }}
                    >
                      Add
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {newProject.requiredSkills.map((skill, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="flex items-center gap-1"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => setNewProject(prev => ({
                            ...prev,
                            requiredSkills: prev.requiredSkills.filter((_, i) => i !== index)
                          }))}
                          className="ml-1 hover:text-red-500"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                  {newProject.requiredSkills.length === 0 && (
                    <p className="text-sm text-gray-500">
                      Add at least one required skill
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowProjectModal(false)}
                disabled={creatingProject}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={creatingProject || !newProject.title || !newProject.description || newProject.requiredSkills.length === 0}
              >
                {creatingProject ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Project
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
  const handleCreateProject = async () => {
    if (!newProject.title.trim() || !newProject.description.trim() || newProject.requiredSkills.length === 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (newProject.minGroupSize > newProject.maxGroupSize) {
      toast.error("Minimum group size cannot be larger than maximum group size");
      return;
    }

    setCreatingProject(true);

    try {
      const projectData = {
        title: newProject.title,
        description: newProject.description,
        difficulty: newProject.difficulty,
        requiredSkills: newProject.requiredSkills,
        maxGroupSize: newProject.maxGroupSize,
        minGroupSize: newProject.minGroupSize,
        deadline: newProject.deadline || undefined,
        status: newProject.status
      };

      console.log('Creating project with data:', projectData);

      const response = await fetch('/api/leader/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(projectData)
      });

      const result = await response.json();
      console.log('Create project response:', result);

      if (response.ok && result.success) {
        toast.success("Project created successfully!");

        // Add the new project to state
        const newProjectItem: Project = {
          id: result.projectId || `project-${Date.now()}`,
          ...projectData
        };

        setProjects(prev => [...prev, newProjectItem]);

        // Reset form and close modal
        setNewProject({
          title: '',
          description: '',
          difficulty: 'intermediate',
          requiredSkills: [],
          skillInput: '',
          maxGroupSize: 4,
          minGroupSize: 2,
          deadline: '',
          status: 'active'
        });
        setShowProjectModal(false);
      } else {
        throw new Error(result.error || `HTTP ${response.status}: Failed to create project`);
      }
    } catch (error: unknown) {
      console.error('Error creating project:', error);
      toast.error(error instanceof Error ? error.message : "Failed to create project. Please try again.");
    } finally {
      setCreatingProject(false);
    }
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching group assemble data...');

      // Get auth token from localStorage (same as your announcements setup)
      const getAuthToken = () => {
        if (typeof window !== 'undefined') {
          // Try to get token from localStorage
          const userData = localStorage.getItem('user');
          if (userData) {
            try {
              const parsedUser = JSON.parse(userData);
              return parsedUser.stsTokenManager?.accessToken ||
                parsedUser.accessToken ||
                parsedUser.token;
            } catch (e) {
              console.error('Error parsing user data:', e);
            }
          }

          // Try cookies as fallback
          const cookies = document.cookie.split(';');
          for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'auth-token' || name === 'session') {
              return decodeURIComponent(value);
            }
          }
        }
        return null;
      };

      const authToken = getAuthToken();

      if (!authToken) {
        console.error('No auth token found');
        toast.error('Please login again');
        // Redirect to login or handle as needed
        return;
      }

      // Define proper types
      interface ApiStudentResponse {
        id: string;
        uid?: string;
        fullName: string | 'N/A';
        email: string | 'N/A';
        studentId: string | 'N/A';
        profilePicture?: string | 'N/A';
        photoURL?: string | 'N/A';
        skills: string[];
        major?: string | 'N/A';
        department?: string | 'N/A';
        grade: number;
        averageGrade?: number;
        attendance: number;
        attendancePercentage?: number;
        leadershipScore?: number;
      }

      interface ApiResponse {
        success: boolean;
        students?: ApiStudentResponse[];
        error?: string;
        message?: string;
      }

      // Fetch students with proper auth header
      try {
        const studentsResponse = await fetch('/api/leader/students', {
          credentials: 'include',
          cache: 'no-store',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          }
        });

        console.log('Students response status:', studentsResponse.status);

        if (studentsResponse.ok) {
          const studentsData: ApiResponse = await studentsResponse.json();
          console.log('Students data:', studentsData);

          if (studentsData.success && studentsData.students) {
            const formattedStudents: Student[] = studentsData.students.map((student: ApiStudentResponse) => ({
              id: student.id || student.uid || 'N/A',
              fullName: student.fullName !== 'N/A' ? String(student.fullName) : 'Unknown Student',
              email: student.email !== 'N/A' ? String(student.email) : 'N/A',
              studentId: student.studentId !== 'N/A' ? String(student.studentId) : 'N/A',
              profilePicture: student.profilePicture !== 'N/A' ? String(student.profilePicture) : '',
              skills: Array.isArray(student.skills) ? student.skills :
                student.major !== 'N/A' ? [String(student.major)] :
                  student.department !== 'N/A' ? [String(student.department)] : ['General'],
              grade: typeof student.grade === 'number' ? student.grade : 0,
              attendance: typeof student.attendance === 'number' ? student.attendance : 0,
              isSelected: false,
              leadershipScore: typeof student.leadershipScore === 'number' ? student.leadershipScore : 50,
              compatibilityScore: 0
            }));
            setStudents(formattedStudents);
            console.log(`Loaded ${formattedStudents.length} students`);
          } else {
            console.warn('No student data available:', studentsData);
            setStudents([]);
            if (studentsData.error) {
              toast.error(studentsData.error);
            } else if (studentsData.message) {
              toast.info(studentsData.message);
            }
          }
        } else {
          console.error('Failed to fetch students. HTTP Status:', studentsResponse.status);
          setStudents([]);

          if (studentsResponse.status === 401) {
            toast.error('Session expired. Please login again.');
            // Optional: redirect to login
            // window.location.href = '/login';
          } else if (studentsResponse.status === 403) {
            toast.error('You do not have permission to access this resource');
          } else {
            toast.error(`Failed to load students (HTTP ${studentsResponse.status})`);
          }
        }
      } catch (studentError) {
        console.error('Students fetch error:', studentError);
        setStudents([]);
        toast.error('Network error loading students');
      }

      // Fetch projects with same auth header
      interface ApiProjectResponse {
        id: string;
        title: string;
        description: string;
        difficulty: "beginner" | "intermediate" | "advanced";
        requiredSkills: string[];
        maxGroupSize: number;
        minGroupSize: number;
        deadline?: string;
        status: "active" | "completed" | "draft";
      }

      interface ProjectsApiResponse {
        success: boolean;
        projects?: ApiProjectResponse[];
        error?: string;
        message?: string;
      }

      try {
        const projectsResponse = await fetch('/api/leader/projects', {
          credentials: 'include',
          cache: 'no-store',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          }
        });

        console.log('Projects response status:', projectsResponse.status);

        if (projectsResponse.ok) {
          const projectsData: ProjectsApiResponse = await projectsResponse.json();
          if (projectsData.success && projectsData.projects) {
            setProjects(projectsData.projects);
            console.log(`Loaded ${projectsData.projects.length} projects`);
          } else {
            console.warn('No project data available:', projectsData);
            setProjects([]);
            if (projectsData.error) {
              toast.error(`Projects: ${projectsData.error}`);
            }
          }
        } else {
          console.error('Projects fetch failed. HTTP Status:', projectsResponse.status);
          setProjects([]);

          if (projectsResponse.status === 401) {
            toast.error('Session expired. Please login again.');
          } else if (projectsResponse.status === 403) {
            toast.error('You do not have permission to access projects');
          } else {
            toast.error(`Failed to load projects (HTTP ${projectsResponse.status})`);
          }
        }
      } catch (projectError) {
        console.error('Projects fetch error:', projectError);
        setProjects([]);
        toast.error('Network error loading projects');
      }

      // Fetch groups with same auth header
      interface ApiGroupStudent {
        id: string;
        fullName: string;
        email: string;
        studentId: string;
        profilePicture?: string;
        skills: string[];
        grade: number;
        attendance: number;
      }

      interface ApiGroupResponse {
        id: string;
        name: string;
        projectId: string;
        projectTitle: string;
        students: ApiGroupStudent[];
        status: "draft" | "finalized" | "presenting" | "completed";
        created: string;
        performanceScore?: number;
        notes?: string;
      }

      interface GroupsApiResponse {
        success: boolean;
        groups?: ApiGroupResponse[];
        error?: string;
        message?: string;
      }

      try {
        const groupsResponse = await fetch('/api/leader/groups', {
          credentials: 'include',
          cache: 'no-store',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          }
        });

        console.log('Groups response status:', groupsResponse.status);

        if (groupsResponse.ok) {
          const groupsData: GroupsApiResponse = await groupsResponse.json();
          if (groupsData.success && groupsData.groups) {
            setGroups(groupsData.groups.map(group => ({
              ...group,
              students: group.students.map(student => ({
                ...student,
                isSelected: false,
                currentGroup: group.id,
                leadershipScore: 50,
                compatibilityScore: 0
              }))
            })));
            console.log(`Loaded ${groupsData.groups.length} groups`);
          } else {
            console.warn('No group data available:', groupsData);
            setGroups([]);
            if (groupsData.error) {
              toast.error(`Groups: ${groupsData.error}`);
            }
          }
        } else {
          console.error('Groups fetch failed. HTTP Status:', groupsResponse.status);
          setGroups([]);

          if (groupsResponse.status === 401) {
            toast.error('Session expired. Please login again.');
          } else if (groupsResponse.status === 403) {
            toast.error('You do not have permission to access groups');
          } else if (groupsResponse.status === 500) {
            toast.error('Server error loading groups');
          } else {
            toast.error(`Failed to load groups (HTTP ${groupsResponse.status})`);
          }
        }
      } catch (groupError) {
        console.error('Groups fetch error:', groupError);
        setGroups([]);
        toast.error('Network error loading groups');
      }

    } catch (error) {
      console.error('Overall error fetching data:', error);
      setError("Failed to load data. Please try again.");
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser({
          id: parsedUser.uid || parsedUser.id || 'leader-001',
          fullName: parsedUser.fullName || 'Leader',
          role: parsedUser.role || 'leader',
          profilePicture: parsedUser.profilePicture
        });
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
      }
    }

    fetchData();
  }, [fetchData]);

  // Filter and search
  const filteredStudents = students.filter(student =>
    student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase())) ||
    student.studentId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleStudentSelection = (studentId: string) => {
    setStudents(prev => prev.map(student =>
      student.id === studentId
        ? { ...student, isSelected: !student.isSelected }
        : student
    ));
  };

  const selectAllStudents = () => {
    setStudents(prev => prev.map(student => ({ ...student, isSelected: true })));
  };

  const clearSelection = () => {
    setStudents(prev => prev.map(student => ({ ...student, isSelected: false })));
  };

  const getSelectedCount = () => students.filter(s => s.isSelected).length;
  const getSelectedStudents = () => students.filter(s => s.isSelected);

  const createGroup = async () => {
    const selectedStudentList = getSelectedStudents();

    if (!selectedProject) {
      toast.error("Please select a project");
      return;
    }

    if (selectedStudentList.length === 0) {
      toast.error("Please select at least one student");
      return;
    }

    // Validate group size
    if (selectedStudentList.length < selectedProject.minGroupSize) {
      toast.error(`Minimum group size for this project is ${selectedProject.minGroupSize}`);
      return;
    }

    if (selectedStudentList.length > selectedProject.maxGroupSize) {
      toast.error(`Maximum group size for this project is ${selectedProject.maxGroupSize}`);
      return;
    }

    setCreatingGroup(true);
    try {
      const groupData = {
        name: groupName || `Team ${String.fromCharCode(65 + groups.length)}`,
        projectId: selectedProject.id,
        projectTitle: selectedProject.title,
        studentIds: selectedStudentList.map(s => s.id),
        status: "draft",
        notes: notes,
        created: new Date().toISOString()
      };

      console.log('Creating group with data:', groupData);

      const response = await fetch('/api/leader/groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(groupData)
      });

      const result = await response.json();
      console.log('Create group response:', result);

      if (response.ok && result.success) {
        toast.success("Group created successfully!");

        // Add the new group to state
        const newGroup: Group = {
          id: result.groupId || `group-${Date.now()}`,
          name: groupData.name,
          projectId: groupData.projectId,
          projectTitle: groupData.projectTitle,
          students: selectedStudentList,
          status: "draft",
          created: groupData.created,
          notes: groupData.notes
        };

        setGroups(prev => [...prev, newGroup]);
        clearSelection();
        setGroupName("");
        setSelectedProject(null);
        setNotes("");
        setActiveTab("groups");
      } else {
        throw new Error(result.error || `HTTP ${response.status}: Failed to create group`);
      }
    } catch (error: unknown) {
      console.error('Error creating group:', error);
      toast.error(error instanceof Error ? error.message : "Failed to create group. Please try again.");
    } finally {
      setCreatingGroup(false);
    }
  };

  const autoAssignGroups = () => {
    if (!selectedProject) {
      toast.error("Please select a project first");
      return;
    }

    const availableStudents = students.filter(s => !s.isSelected);

    if (availableStudents.length < autoAssignConfig.minGroupSize) {
      toast.error(`Not enough students for auto-assignment. Minimum ${autoAssignConfig.minGroupSize} required.`);
      return;
    }

    // Advanced auto-assignment algorithm
    const assignedGroups: Group[] = [];
    const shuffledStudents = [...availableStudents];

    // Sort students based on configuration
    if (autoAssignConfig.balanceGrades) {
      shuffledStudents.sort((a, b) => a.grade - b.grade);
    }

    // Create groups
    const groupCount = Math.ceil(availableStudents.length / autoAssignConfig.maxGroupSize);

    for (let i = 0; i < groupCount; i++) {
      const startIdx = i * autoAssignConfig.maxGroupSize;
      const endIdx = Math.min(startIdx + autoAssignConfig.maxGroupSize, shuffledStudents.length);
      const groupStudents = shuffledStudents.slice(startIdx, endIdx);

      if (groupStudents.length >= autoAssignConfig.minGroupSize) {
        assignedGroups.push({
          id: `auto-group-${Date.now()}-${i}`,
          name: `Auto Team ${String.fromCharCode(65 + i)}`,
          projectId: selectedProject.id,
          projectTitle: selectedProject.title,
          students: groupStudents,
          status: "draft",
          created: new Date().toISOString()
        });
      }
    }

    if (assignedGroups.length > 0) {
      setGroups(prev => [...prev, ...assignedGroups]);
      toast.success(`Created ${assignedGroups.length} groups automatically`);
      setActiveTab("groups");
    } else {
      toast.error("Could not create any valid groups with current configuration");
    }
  };

  const finalizeGroup = async (groupId: string) => {
    try {
      const response = await fetch(`/api/leader/groups/${groupId}/finalize`, {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setGroups(prev => prev.map(group =>
            group.id === groupId ? { ...group, status: "finalized" } : group
          ));
          toast.success("Group finalized successfully!");
        } else {
          throw new Error(result.error || "Failed to finalize group");
        }
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error: unknown) {
      console.error('Error finalizing group:', error);
      toast.error(error instanceof Error ? error.message : "Failed to finalize group");
    }
  };

  const deleteGroup = async (groupId: string) => {
    if (!confirm("Are you sure you want to delete this group? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/leader/groups/${groupId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setGroups(prev => prev.filter(group => group.id !== groupId));
          toast.success("Group deleted successfully!");
        } else {
          throw new Error(result.error || "Failed to delete group");
        }
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error: unknown) {
      console.error('Error deleting group:', error);
      toast.error(error instanceof Error ? error.message : "Failed to delete group");
    }
  };

  const getProjectById = (projectId: string) => {
    return projects.find(p => p.id === projectId);
  };

  const getDifficultyColor = (difficulty: Project["difficulty"]) => {
    switch (difficulty) {
      case "beginner": return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "intermediate": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "advanced": return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  const getStatusColor = (status: Group["status"]) => {
    switch (status) {
      case "draft": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "finalized": return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "presenting": return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      case "completed": return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  const exportGroups = () => {
    const data = {
      groups: groups,
      exportedAt: new Date().toISOString(),
      totalStudents: students.length,
      totalGroups: groups.length,
      selectedProject: selectedProject?.title || 'None'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `group-assignments-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("Groups exported successfully!");
  };

  const notifyStudents = () => {
    toast.info("Notification feature coming soon!");
  };

  const calculateGroupCompatibility = (groupStudents: Student[]) => {
    if (groupStudents.length === 0) return 0;

    const avgGrade = groupStudents.reduce((sum, s) => sum + s.grade, 0) / groupStudents.length;
    const skillDiversity = new Set(groupStudents.flatMap(s => s.skills)).size;
    const leadershipBalance = groupStudents.reduce((sum, s) => sum + (s.leadershipScore || 50), 0) / groupStudents.length;

    return Math.min(100, Math.round((avgGrade * 0.4) + (skillDiversity * 10) + (leadershipBalance * 0.5)));
  };

  const renderLoadingState = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton className="h-[500px] w-full rounded-xl" />
        <Skeleton className="h-[500px] w-full rounded-xl lg:col-span-2" />
      </div>
    </div>
  );

  const renderEmptyState = (type: 'students' | 'projects' | 'groups') => {
    const messages = {
      students: {
        title: "No Students Available",
        message: "There are no students in your class yet.",
        icon: <Users className="h-12 w-12 mx-auto mb-3 text-gray-400" />
      },
      projects: {
        title: "No Projects Available",
        message: "There are no projects available for group assignment.",
        icon: <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-400" />
      },
      groups: {
        title: "No Groups Created",
        message: "Start by selecting students and a project to create your first group.",
        icon: <Target className="h-12 w-12 mx-auto mb-3 text-gray-400" />
      }
    };

    const msg = messages[type];

    return (
      <Card>
        <CardContent className="text-center py-12">
          {msg.icon}
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{msg.title}</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{msg.message}</p>
          {type === 'projects' && (
            <Button onClick={() => setShowProjectModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Project
            </Button>
          )}
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <DashboardLayout user={user} loading={true}>
        {renderLoadingState()}
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout user={user} loading={false}>
        <div className="space-y-6">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-900 dark:text-red-400 mb-4">Error Loading Data</h2>
            <p className="text-red-700 dark:text-red-300 mb-6">{error}</p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={fetchData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
              <Button onClick={() => window.location.reload()}>
                Refresh Page
              </Button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} loading={false}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Assemble Groups</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Create and manage project teams for your class
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={exportGroups}
              disabled={groups.length === 0}
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
            <Button
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              onClick={notifyStudents}
              disabled={groups.length === 0}
            >
              <Mail className="h-4 w-4" />
              Notify Students
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={fetchData}
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{students.length}</h3>
                </div>
                <Users className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Groups</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{groups.length}</h3>
                </div>
                <Target className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Available Projects</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{projects.length}</h3>
                </div>
                <BookOpen className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Selected</p>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{getSelectedCount()}</h3>
                </div>
                <CheckCircle className="h-8 w-8 text-orange-600 dark:text-orange-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content with Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full md:w-auto grid-cols-2">
            <TabsTrigger value="students" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Students & Projects
              <Badge variant="secondary" className="ml-2 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                {students.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="groups" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Current Groups
              <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                {groups.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* Students & Projects Tab */}
          <TabsContent value="students" className="space-y-6">
            {students.length === 0 || projects.length === 0 ? (
              <div className="space-y-4">
                {students.length === 0 && renderEmptyState('students')}
                {projects.length === 0 && renderEmptyState('projects')}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Projects Panel */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Available Projects</span>
                      <Badge variant="outline">
                        {projects.length}
                      </Badge>
                    </CardTitle>
                    <CardDescription>Select a project for group assignment</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                      {projects.map(project => (
                        <div
                          key={project.id}
                          className={`p-4 border rounded-lg cursor-pointer transition-all ${selectedProject?.id === project.id
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-700"
                            : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                            }`}
                          onClick={() => setSelectedProject(project)}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                              {project.title}
                            </h3>
                            <Badge variant="secondary" className={getDifficultyColor(project.difficulty)}>
                              {project.difficulty}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                            {project.description}
                          </p>
                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-1">
                              {project.requiredSkills.slice(0, 3).map(skill => (
                                <Badge key={skill} variant="outline" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                              {project.requiredSkills.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{project.requiredSkills.length - 3} more
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                              <span>Size: {project.minGroupSize}-{project.maxGroupSize}</span>
                              {project.deadline && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Due: {new Date(project.deadline).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Students Panel */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <CardTitle>Student Roster</CardTitle>
                        <CardDescription>
                          {getSelectedCount()} of {students.length} students selected
                        </CardDescription>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={selectAllStudents} disabled={students.length === 0}>
                          <UserPlus className="h-4 w-4 mr-1" />
                          Select All
                        </Button>
                        <Button variant="outline" size="sm" onClick={clearSelection} disabled={getSelectedCount() === 0}>
                          <UserMinus className="h-4 w-4 mr-1" />
                          Clear
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}>
                          <Settings className="h-4 w-4 mr-1" />
                          Settings
                        </Button>
                      </div>
                    </div>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search students by name, email, ID, or skills..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        disabled={students.length === 0}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    {showAdvancedOptions && (
                      <Card className="mb-4 border-blue-200 dark:border-blue-800">
                        <CardContent className="pt-4">
                          <div className="space-y-4">
                            <h4 className="font-medium text-gray-900 dark:text-gray-100">Auto-Assign Settings</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Group Size Range</Label>
                                <div className="flex items-center gap-4">
                                  <div className="flex-1">
                                    <Label className="text-xs text-gray-500">Min: {autoAssignConfig.minGroupSize}</Label>
                                    <Slider
                                      value={[autoAssignConfig.minGroupSize]}
                                      min={2}
                                      max={6}
                                      step={1}
                                      onValueChange={([value]) => setAutoAssignConfig(prev => ({
                                        ...prev,
                                        minGroupSize: value
                                      }))}
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <Label className="text-xs text-gray-500">Max: {autoAssignConfig.maxGroupSize}</Label>
                                    <Slider
                                      value={[autoAssignConfig.maxGroupSize]}
                                      min={3}
                                      max={8}
                                      step={1}
                                      onValueChange={([value]) => setAutoAssignConfig(prev => ({
                                        ...prev,
                                        maxGroupSize: value
                                      }))}
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <Label htmlFor="balance-skills">Balance Skills</Label>
                                  <Switch
                                    id="balance-skills"
                                    checked={autoAssignConfig.balanceSkills}
                                    onCheckedChange={(checked) => setAutoAssignConfig(prev => ({
                                      ...prev,
                                      balanceSkills: checked
                                    }))}
                                  />
                                </div>
                                <div className="flex items-center justify-between">
                                  <Label htmlFor="balance-grades">Balance Grades</Label>
                                  <Switch
                                    id="balance-grades"
                                    checked={autoAssignConfig.balanceGrades}
                                    onCheckedChange={(checked) => setAutoAssignConfig(prev => ({
                                      ...prev,
                                      balanceGrades: checked
                                    }))}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                      {filteredStudents.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Users className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                          <p>{students.length === 0 ? "No students available" : "No students found matching your search."}</p>
                        </div>
                      ) : (
                        filteredStudents.map(student => (
                          <div
                            key={student.id}
                            className={`flex items-center gap-4 p-3 border rounded-lg transition-all ${student.isSelected
                              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-700"
                              : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                              }`}
                          >
                            <Checkbox
                              checked={student.isSelected}
                              onCheckedChange={() => toggleStudentSelection(student.id)}
                            />
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={student.profilePicture} />
                              <AvatarFallback>
                                {student.fullName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                                  {student.fullName}
                                </h3>
                                <Badge variant="outline" className="text-xs">
                                  {student.studentId}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {student.grade}%
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 truncate">
                                {student.email}
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {student.skills.slice(0, 3).map(skill => (
                                  <Badge key={skill} variant="secondary" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                                {student.skills.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{student.skills.length - 3} more
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <div className="text-right space-y-1">
                              <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                                <Clock className="h-3 w-3" />
                                {student.attendance}%
                              </div>
                              {student.leadershipScore && (
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  Leadership: {student.leadershipScore}
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Group Creation Panel */}
            {selectedProject && students.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Create New Group</CardTitle>
                  <CardDescription>
                    Assign selected students to &quot;{selectedProject.title}&quot;
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="group-name">Group Name</Label>
                        <Input
                          id="group-name"
                          placeholder="Enter group name..."
                          value={groupName}
                          onChange={(e) => setGroupName(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="group-notes">Notes (Optional)</Label>
                        <Textarea
                          id="group-notes"
                          placeholder="Add any notes about this group..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows={3}
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Selected Students:</span>
                          <span className="font-semibold">{getSelectedCount()}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Required Group Size:</span>
                          <span>
                            {selectedProject.minGroupSize}-{selectedProject.maxGroupSize}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Status:</span>
                          <Badge variant={
                            getSelectedCount() >= selectedProject.minGroupSize &&
                              getSelectedCount() <= selectedProject.maxGroupSize
                              ? "default"
                              : "destructive"
                          }>
                            {getSelectedCount() < selectedProject.minGroupSize && "Too Small"}
                            {getSelectedCount() > selectedProject.maxGroupSize && "Too Large"}
                            {getSelectedCount() >= selectedProject.minGroupSize &&
                              getSelectedCount() <= selectedProject.maxGroupSize && "Valid"}
                          </Badge>
                        </div>
                      </div>

                      <div className="pt-4">
                        <div className="flex flex-wrap gap-3">
                          <Button
                            onClick={createGroup}
                            disabled={
                              getSelectedCount() < selectedProject.minGroupSize ||
                              getSelectedCount() > selectedProject.maxGroupSize ||
                              creatingGroup
                            }
                            className="flex items-center gap-2"
                          >
                            {creatingGroup ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Creating...
                              </>
                            ) : (
                              <>
                                <Save className="h-4 w-4" />
                                Create Group
                              </>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={autoAssignGroups}
                            className="flex items-center gap-2"
                          >
                            <Shuffle className="h-4 w-4" />
                            Auto-Assign
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Groups Tab */}
          <TabsContent value="groups" className="space-y-6">
            {groups.length === 0 ? (
              renderEmptyState('groups')
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {groups.map(group => {
                    const project = getProjectById(group.projectId);
                    const compatibility = calculateGroupCompatibility(group.students);

                    return (
                      <Card key={group.id} className="relative">
                        {group.status === "draft" && (
                          <div className="absolute top-3 right-3">
                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
                              Draft
                            </Badge>
                          </div>
                        )}
                        <CardHeader>
                          <CardTitle className="flex items-center justify-between">
                            <span>{group.name}</span>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Settings className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                  <Edit3 className="h-4 w-4 mr-2" />
                                  Edit Group
                                </DropdownMenuItem>
                                {group.status === "draft" && (
                                  <DropdownMenuItem onClick={() => finalizeGroup(group.id)}>
                                    <Save className="h-4 w-4 mr-2" />
                                    Finalize
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() => deleteGroup(group.id)}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </CardTitle>
                          <CardDescription>
                            {project?.title || group.projectTitle} • {group.students.length} members
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Badge className={getStatusColor(group.status)}>
                                  {group.status}
                                </Badge>
                                <Badge variant="outline">
                                  Compatibility: {compatibility}%
                                </Badge>
                              </div>
                              {group.performanceScore && (
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                  Performance: {group.performanceScore}%
                                </div>
                              )}
                            </div>

                            <div className="space-y-3">
                              {group.students.map(student => (
                                <div key={student.id} className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarImage src={student.profilePicture} />
                                    <AvatarFallback>
                                      {student.fullName.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                      {student.fullName}
                                    </p>
                                    <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                                      <span>Grade: {student.grade}%</span>
                                      <span>•</span>
                                      <span>Attendance: {student.attendance}%</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {group.notes && (
                              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                                <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                                  {group.notes}
                                </p>
                              </div>
                            )}

                            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                              <div className="text-xs text-gray-600 dark:text-gray-400">
                                Created {new Date(group.created).toLocaleDateString()}
                              </div>
                              <Button
                                size="sm"
                                variant={group.status === "finalized" ? "default" : "outline"}
                                onClick={() => group.status === "draft" && finalizeGroup(group.id)}
                                disabled={group.status === "finalized"}
                              >
                                {group.status === "finalized" ? "Finalized" : "Finalize"}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
      {showProjectModal && renderCreateProjectModal()}
    </DashboardLayout>
  );
}