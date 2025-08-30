import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  Plus,
  Edit,
  Trash2,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Star,
  Award,
  Filter,
  Search,
  MoreHorizontal,
  BookOpen,
  Users,
  Briefcase,
  GraduationCap,
  Zap,
  BarChart3,
  Settings,
  X,
  Save
} from 'lucide-react';

interface Goal {
  id: string;
  title: string;
  description: string;
  category: 'technical' | 'career' | 'personal' | 'learning' | 'project';
  priority: 'low' | 'medium' | 'high';
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  progress: number;
  targetDate: Date;
  createdDate: Date;
  completedDate?: Date;
  milestones: Milestone[];
  tags: string[];
  mentorId?: string;
  mentorName?: string;
  estimatedHours?: number;
  actualHours?: number;
  resources: Resource[];
  notes: string;
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  completedDate?: Date;
  dueDate: Date;
  weight: number; // Percentage of total goal
}

interface Resource {
  id: string;
  title: string;
  type: 'link' | 'file' | 'book' | 'course';
  url?: string;
  description?: string;
}

interface GoalTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  estimatedDuration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  defaultMilestones: Omit<Milestone, 'id' | 'completed' | 'completedDate'>[];
  tags: string[];
}

interface GoalManagerProps {
  userRole: 'mentor' | 'mentee';
  goals?: Goal[];
  onCreateGoal?: (goal: Omit<Goal, 'id' | 'createdDate'>) => void;
  onUpdateGoal?: (goalId: string, updates: Partial<Goal>) => void;
  onDeleteGoal?: (goalId: string) => void;
  onCompleteGoal?: (goalId: string) => void;
}

export const GoalManager: React.FC<GoalManagerProps> = ({
  userRole,
  goals = [],
  onCreateGoal,
  onUpdateGoal,
  onDeleteGoal,
  onCompleteGoal
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'all' | 'templates'>('active');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'progress' | 'priority' | 'created'>('dueDate');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Mock goals data
  const mockGoals: Goal[] = [
    {
      id: '1',
      title: 'Master React Hooks',
      description: 'Learn advanced React hooks patterns and create custom hooks',
      category: 'technical',
      priority: 'high',
      status: 'active',
      progress: 75,
      targetDate: new Date(2024, 1, 15),
      createdDate: new Date(2024, 0, 1),
      milestones: [
        {
          id: '1-1',
          title: 'Learn useState and useEffect',
          description: 'Master basic hooks',
          completed: true,
          completedDate: new Date(2024, 0, 10),
          dueDate: new Date(2024, 0, 15),
          weight: 30
        },
        {
          id: '1-2',
          title: 'Learn useContext and useReducer',
          description: 'Advanced state management',
          completed: true,
          completedDate: new Date(2024, 0, 25),
          dueDate: new Date(2024, 0, 30),
          weight: 40
        },
        {
          id: '1-3',
          title: 'Create custom hooks',
          description: 'Build reusable custom hooks',
          completed: false,
          dueDate: new Date(2024, 1, 10),
          weight: 30
        }
      ],
      tags: ['react', 'javascript', 'frontend'],
      mentorId: '1',
      mentorName: 'Dr. Michael Torres',
      estimatedHours: 40,
      actualHours: 30,
      resources: [
        {
          id: '1',
          title: 'React Hooks Documentation',
          type: 'link',
          url: 'https://reactjs.org/docs/hooks-intro.html',
          description: 'Official React hooks documentation'
        }
      ],
      notes: 'Making good progress. Need to focus on custom hooks next.'
    },
    {
      id: '2',
      title: 'Build Portfolio Website',
      description: 'Create a professional portfolio website showcasing projects',
      category: 'project',
      priority: 'medium',
      status: 'active',
      progress: 45,
      targetDate: new Date(2024, 2, 1),
      createdDate: new Date(2024, 0, 5),
      milestones: [
        {
          id: '2-1',
          title: 'Design wireframes',
          description: 'Create website wireframes and mockups',
          completed: true,
          completedDate: new Date(2024, 0, 15),
          dueDate: new Date(2024, 0, 20),
          weight: 20
        },
        {
          id: '2-2',
          title: 'Set up development environment',
          description: 'Initialize project and configure tools',
          completed: true,
          completedDate: new Date(2024, 0, 22),
          dueDate: new Date(2024, 0, 25),
          weight: 15
        },
        {
          id: '2-3',
          title: 'Implement homepage',
          description: 'Build the main landing page',
          completed: false,
          dueDate: new Date(2024, 1, 5),
          weight: 35
        },
        {
          id: '2-4',
          title: 'Add project showcases',
          description: 'Create project gallery and case studies',
          completed: false,
          dueDate: new Date(2024, 1, 20),
          weight: 30
        }
      ],
      tags: ['portfolio', 'web-development', 'design'],
      estimatedHours: 60,
      actualHours: 27,
      resources: [],
      notes: 'Design phase completed. Moving to implementation.'
    },
    {
      id: '3',
      title: 'Complete System Design Course',
      description: 'Finish comprehensive system design course and practice problems',
      category: 'learning',
      priority: 'high',
      status: 'completed',
      progress: 100,
      targetDate: new Date(2024, 0, 30),
      createdDate: new Date(2023, 11, 1),
      completedDate: new Date(2024, 0, 28),
      milestones: [
        {
          id: '3-1',
          title: 'Complete course modules',
          description: 'Finish all video lectures',
          completed: true,
          completedDate: new Date(2024, 0, 20),
          dueDate: new Date(2024, 0, 25),
          weight: 60
        },
        {
          id: '3-2',
          title: 'Practice design problems',
          description: 'Solve 10 system design problems',
          completed: true,
          completedDate: new Date(2024, 0, 28),
          dueDate: new Date(2024, 0, 30),
          weight: 40
        }
      ],
      tags: ['system-design', 'architecture', 'scalability'],
      mentorId: '2',
      mentorName: 'Alex Rivera',
      estimatedHours: 80,
      actualHours: 75,
      resources: [
        {
          id: '2',
          title: 'System Design Primer',
          type: 'link',
          url: 'https://github.com/donnemartin/system-design-primer',
          description: 'Comprehensive system design guide'
        }
      ],
      notes: 'Successfully completed! Great foundation for interviews.'
    }
  ];

  const goalTemplates: GoalTemplate[] = [
    {
      id: 't1',
      title: 'Learn a New Programming Language',
      description: 'Master the fundamentals of a new programming language',
      category: 'technical',
      estimatedDuration: '3 months',
      difficulty: 'intermediate',
      defaultMilestones: [
        {
          title: 'Learn syntax and basic concepts',
          description: 'Understand variables, functions, and control structures',
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          weight: 30
        },
        {
          title: 'Build small projects',
          description: 'Create 3-5 small practice projects',
          dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
          weight: 40
        },
        {
          title: 'Complete a substantial project',
          description: 'Build a complete application',
          dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
          weight: 30
        }
      ],
      tags: ['programming', 'technical-skills', 'learning']
    },
    {
      id: 't2',
      title: 'Prepare for Technical Interviews',
      description: 'Get ready for software engineering interviews',
      category: 'career',
      estimatedDuration: '6 weeks',
      difficulty: 'intermediate',
      defaultMilestones: [
        {
          title: 'Review data structures and algorithms',
          description: 'Study common DSA concepts',
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          weight: 40
        },
        {
          title: 'Practice coding problems',
          description: 'Solve 100+ LeetCode problems',
          dueDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
          weight: 40
        },
        {
          title: 'Mock interviews',
          description: 'Complete 5+ mock interview sessions',
          dueDate: new Date(Date.now() + 42 * 24 * 60 * 60 * 1000),
          weight: 20
        }
      ],
      tags: ['interview-prep', 'career', 'algorithms']
    },
    {
      id: 't3',
      title: 'Build a Full-Stack Application',
      description: 'Create a complete web application from scratch',
      category: 'project',
      estimatedDuration: '4 months',
      difficulty: 'advanced',
      defaultMilestones: [
        {
          title: 'Plan and design the application',
          description: 'Create wireframes, database schema, and API design',
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          weight: 15
        },
        {
          title: 'Implement backend API',
          description: 'Build REST API with database integration',
          dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
          weight: 40
        },
        {
          title: 'Build frontend interface',
          description: 'Create responsive user interface',
          dueDate: new Date(Date.now() + 100 * 24 * 60 * 60 * 1000),
          weight: 35
        },
        {
          title: 'Deploy and optimize',
          description: 'Deploy to production and optimize performance',
          dueDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
          weight: 10
        }
      ],
      tags: ['full-stack', 'project', 'web-development']
    }
  ];

  const allGoals = [...goals, ...mockGoals];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical':
        return <BookOpen className="w-5 h-5" />;
      case 'career':
        return <Briefcase className="w-5 h-5" />;
      case 'personal':
        return <Users className="w-5 h-5" />;
      case 'learning':
        return <GraduationCap className="w-5 h-5" />;
      case 'project':
        return <Zap className="w-5 h-5" />;
      default:
        return <Target className="w-5 h-5" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400';
      case 'completed':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      case 'paused':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'cancelled':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const filteredGoals = allGoals
    .filter(goal => {
      const matchesTab = activeTab === 'all' || 
        (activeTab === 'active' && goal.status === 'active') ||
        (activeTab === 'completed' && goal.status === 'completed');
      
      const matchesSearch = goal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        goal.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        goal.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCategory = filterCategory === 'all' || goal.category === filterCategory;
      const matchesPriority = filterPriority === 'all' || goal.priority === filterPriority;
      
      return matchesTab && matchesSearch && matchesCategory && matchesPriority;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'dueDate':
          return a.targetDate.getTime() - b.targetDate.getTime();
        case 'progress':
          return b.progress - a.progress;
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'created':
          return b.createdDate.getTime() - a.createdDate.getTime();
        default:
          return 0;
      }
    });

  const stats = {
    total: allGoals.length,
    active: allGoals.filter(g => g.status === 'active').length,
    completed: allGoals.filter(g => g.status === 'completed').length,
    overdue: allGoals.filter(g => g.status === 'active' && g.targetDate < new Date()).length,
    averageProgress: Math.round(
      allGoals.filter(g => g.status === 'active').reduce((sum, g) => sum + g.progress, 0) /
      Math.max(allGoals.filter(g => g.status === 'active').length, 1)
    )
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const getDaysUntilDue = (dueDate: Date) => {
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const GoalCard = ({ goal }: { goal: Goal }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
            {getCategoryIcon(goal.category)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">{goal.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">{goal.category}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(goal.priority)}`}>
            {goal.priority}
          </span>
          <button
            onClick={() => {
              setSelectedGoal(goal);
              setShowEditModal(true);
            }}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
        {goal.description}
      </p>
      
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">Progress</span>
          <span className="font-medium text-gray-900 dark:text-white">{goal.progress}%</span>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${goal.progress}%` }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={`h-2 rounded-full ${
              goal.progress >= 80 ? 'bg-green-600' :
              goal.progress >= 50 ? 'bg-blue-600' :
              goal.progress >= 25 ? 'bg-yellow-600' :
              'bg-red-600'
            }`}
          />
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-500">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(goal.targetDate)}</span>
          </div>
          
          <div className={`flex items-center space-x-1 ${
            getDaysUntilDue(goal.targetDate) < 0 ? 'text-red-600' :
            getDaysUntilDue(goal.targetDate) <= 7 ? 'text-yellow-600' :
            'text-gray-500 dark:text-gray-500'
          }`}>
            <Clock className="w-4 h-4" />
            <span>
              {getDaysUntilDue(goal.targetDate) < 0 ? 
                `${Math.abs(getDaysUntilDue(goal.targetDate))} days overdue` :
                `${getDaysUntilDue(goal.targetDate)} days left`
              }
            </span>
          </div>
        </div>
        
        {goal.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {goal.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 text-xs rounded"
              >
                {tag}
              </span>
            ))}
            {goal.tags.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 text-xs rounded">
                +{goal.tags.length - 3}
              </span>
            )}
          </div>
        )}
        
        <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-slate-700">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(goal.status)}`}>
            {goal.status}
          </span>
          
          <div className="flex space-x-2">
            <button
              onClick={() => {
                setSelectedGoal(goal);
                setShowEditModal(true);
              }}
              className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
            >
              <Edit className="w-4 h-4" />
            </button>
            
            {goal.status === 'active' && onCompleteGoal && (
              <button
                onClick={() => onCompleteGoal(goal.id)}
                className="p-1 text-gray-400 hover:text-green-600 transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
            )}
            
            {onDeleteGoal && (
              <button
                onClick={() => onDeleteGoal(goal.id)}
                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Header and Stats */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Target className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Goal Manager</h1>
              <p className="text-gray-600 dark:text-gray-400">Track your learning and career goals</p>
            </div>
          </div>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Goal</span>
          </button>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Goals</div>
          </div>
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Active</div>
          </div>
          <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.completed}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
          </div>
          <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Overdue</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{stats.averageProgress}%</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Avg Progress</div>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-100 dark:bg-slate-700 p-1 rounded-lg">
            {[
              { id: 'active', label: 'Active', count: stats.active },
              { id: 'completed', label: 'Completed', count: stats.completed },
              { id: 'all', label: 'All', count: stats.total },
              { id: 'templates', label: 'Templates', count: goalTemplates.length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
          
          {/* Search and Filters */}
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search goals..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
              />
            </div>
            
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Categories</option>
              <option value="technical">Technical</option>
              <option value="career">Career</option>
              <option value="personal">Personal</option>
              <option value="learning">Learning</option>
              <option value="project">Project</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            >
              <option value="dueDate">Due Date</option>
              <option value="progress">Progress</option>
              <option value="priority">Priority</option>
              <option value="created">Created Date</option>
            </select>
          </div>
        </div>
      </div>

      {/* Goals Grid/List */}
      {activeTab === 'templates' ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Goal Templates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goalTemplates.map((template) => (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-gray-200 dark:border-slate-600 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => {
                  // Pre-fill create modal with template data
                  setShowCreateModal(true);
                }}
              >
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                    {getCategoryIcon(template.category)}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">{template.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">{template.category}</p>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                  {template.description}
                </p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-500">
                    <span>Duration:</span>
                    <span className="font-medium">{template.estimatedDuration}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-500">
                    <span>Difficulty:</span>
                    <span className={`font-medium capitalize ${
                      template.difficulty === 'advanced' ? 'text-red-600' :
                      template.difficulty === 'intermediate' ? 'text-yellow-600' :
                      'text-green-600'
                    }`}>
                      {template.difficulty}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-500">
                    <span>Milestones:</span>
                    <span className="font-medium">{template.defaultMilestones.length}</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {template.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 text-xs rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                
                <button className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                  Use Template
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
          
          {filteredGoals.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-12">
              <Target className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No goals found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-center mb-4">
                {activeTab === 'active' ? 'Create your first goal to get started!' : 
                 searchTerm ? 'Try adjusting your search or filters.' : 
                 'No goals match your current filters.'}
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Goal
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Goal Modal */}
      <AnimatePresence>
        {(showCreateModal || showEditModal) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => {
              setShowCreateModal(false);
              setShowEditModal(false);
              setSelectedGoal(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {showCreateModal ? 'Create New Goal' : 'Edit Goal'}
                </h2>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    setSelectedGoal(null);
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Goal form would go here */}
              <div className="text-center py-8">
                <Target className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  Goal creation/editing form will be implemented here
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
