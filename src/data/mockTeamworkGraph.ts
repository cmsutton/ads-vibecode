// Mock data for Teamwork Graph demo mode
// Simulates API responses when no live connection is configured

import type { AtlassianTeam, AtlassianGoal, AtlassianProject } from '../services/teamworkGraph';

export const mockTeams: AtlassianTeam[] = [
  { id: 'ari:cloud:identity::team/1', displayName: 'Platform Engineering', description: 'Core platform and infrastructure', state: 'ACTIVE' },
  { id: 'ari:cloud:identity::team/2', displayName: 'Frontend Experience', description: 'User-facing UI and design system', state: 'ACTIVE' },
  { id: 'ari:cloud:identity::team/3', displayName: 'Data & Analytics', description: 'Data pipelines and business intelligence', state: 'ACTIVE' },
  { id: 'ari:cloud:identity::team/4', displayName: 'DevOps & SRE', description: 'Reliability, CI/CD, and infrastructure automation', state: 'ACTIVE' },
  { id: 'ari:cloud:identity::team/5', displayName: 'Security', description: 'Application and infrastructure security', state: 'ACTIVE' },
  { id: 'ari:cloud:identity::team/6', displayName: 'Mobile', description: 'iOS and Android application development', state: 'ACTIVE' },
];

export const mockGoals: AtlassianGoal[] = [
  { id: 'ari:cloud:townsquare::goal/1', name: 'Improve platform reliability to 99.95% uptime', status: 'ON_TRACK', phase: 'IN_PROGRESS', dueDate: '2026-06-30' },
  { id: 'ari:cloud:townsquare::goal/2', name: 'Launch redesigned customer portal', status: 'AT_RISK', phase: 'IN_PROGRESS', dueDate: '2026-04-15' },
  { id: 'ari:cloud:townsquare::goal/3', name: 'Reduce mean time to recovery by 40%', status: 'ON_TRACK', phase: 'IN_PROGRESS', dueDate: '2026-09-30' },
  { id: 'ari:cloud:townsquare::goal/4', name: 'Migrate to unified design system', status: 'ON_TRACK', phase: 'IN_PROGRESS', dueDate: '2026-05-31' },
  { id: 'ari:cloud:townsquare::goal/5', name: 'Achieve SOC 2 Type II compliance', status: 'OFF_TRACK', phase: 'IN_PROGRESS', dueDate: '2026-03-31' },
  { id: 'ari:cloud:townsquare::goal/6', name: 'Ship mobile app v3.0', status: 'ON_TRACK', phase: 'IN_PROGRESS', dueDate: '2026-07-15' },
];

export const mockProjects: AtlassianProject[] = [
  { id: 'ari:cloud:jira::project/PLAT', name: 'Platform Core', key: 'PLAT', projectTypeKey: 'software' },
  { id: 'ari:cloud:jira::project/FEX', name: 'Frontend Experience', key: 'FEX', projectTypeKey: 'software' },
  { id: 'ari:cloud:jira::project/DATA', name: 'Data Pipeline', key: 'DATA', projectTypeKey: 'software' },
  { id: 'ari:cloud:jira::project/OPS', name: 'DevOps Tooling', key: 'OPS', projectTypeKey: 'software' },
  { id: 'ari:cloud:jira::project/SEC', name: 'Security Initiatives', key: 'SEC', projectTypeKey: 'software' },
  { id: 'ari:cloud:jira::project/MOB', name: 'Mobile App', key: 'MOB', projectTypeKey: 'software' },
  { id: 'ari:cloud:jira::project/DS', name: 'Design System', key: 'DS', projectTypeKey: 'software' },
];

// Relationships: team -> goals
export const mockTeamGoalLinks: Array<{ teamId: string; goalId: string }> = [
  { teamId: 'ari:cloud:identity::team/1', goalId: 'ari:cloud:townsquare::goal/1' },
  { teamId: 'ari:cloud:identity::team/1', goalId: 'ari:cloud:townsquare::goal/3' },
  { teamId: 'ari:cloud:identity::team/2', goalId: 'ari:cloud:townsquare::goal/2' },
  { teamId: 'ari:cloud:identity::team/2', goalId: 'ari:cloud:townsquare::goal/4' },
  { teamId: 'ari:cloud:identity::team/3', goalId: 'ari:cloud:townsquare::goal/1' },
  { teamId: 'ari:cloud:identity::team/4', goalId: 'ari:cloud:townsquare::goal/1' },
  { teamId: 'ari:cloud:identity::team/4', goalId: 'ari:cloud:townsquare::goal/3' },
  { teamId: 'ari:cloud:identity::team/5', goalId: 'ari:cloud:townsquare::goal/5' },
  { teamId: 'ari:cloud:identity::team/6', goalId: 'ari:cloud:townsquare::goal/6' },
];

// Relationships: project -> goals
export const mockProjectGoalLinks: Array<{ projectId: string; goalId: string }> = [
  { projectId: 'ari:cloud:jira::project/PLAT', goalId: 'ari:cloud:townsquare::goal/1' },
  { projectId: 'ari:cloud:jira::project/FEX', goalId: 'ari:cloud:townsquare::goal/2' },
  { projectId: 'ari:cloud:jira::project/FEX', goalId: 'ari:cloud:townsquare::goal/4' },
  { projectId: 'ari:cloud:jira::project/DATA', goalId: 'ari:cloud:townsquare::goal/1' },
  { projectId: 'ari:cloud:jira::project/OPS', goalId: 'ari:cloud:townsquare::goal/3' },
  { projectId: 'ari:cloud:jira::project/SEC', goalId: 'ari:cloud:townsquare::goal/5' },
  { projectId: 'ari:cloud:jira::project/MOB', goalId: 'ari:cloud:townsquare::goal/6' },
  { projectId: 'ari:cloud:jira::project/DS', goalId: 'ari:cloud:townsquare::goal/4' },
];

// Relationships: project dependencies
export const mockProjectDependencies: Array<{ sourceId: string; targetId: string }> = [
  { sourceId: 'ari:cloud:jira::project/FEX', targetId: 'ari:cloud:jira::project/DS' },
  { sourceId: 'ari:cloud:jira::project/MOB', targetId: 'ari:cloud:jira::project/PLAT' },
  { sourceId: 'ari:cloud:jira::project/MOB', targetId: 'ari:cloud:jira::project/DS' },
  { sourceId: 'ari:cloud:jira::project/DATA', targetId: 'ari:cloud:jira::project/PLAT' },
  { sourceId: 'ari:cloud:jira::project/OPS', targetId: 'ari:cloud:jira::project/PLAT' },
  { sourceId: 'ari:cloud:jira::project/SEC', targetId: 'ari:cloud:jira::project/PLAT' },
];
