import { useState, useCallback } from 'react';
import { token } from '@atlaskit/tokens';
import styled from '@emotion/styled';
import Heading from '@atlaskit/heading';
import Button from '@atlaskit/button/new';
import Textfield from '@atlaskit/textfield';
import { Box, Inline, Stack, Text, xcss } from '@atlaskit/primitives';
import Tabs, { Tab, TabList, TabPanel } from '@atlaskit/tabs';
import Lozenge from '@atlaskit/lozenge';
import Spinner from '@atlaskit/spinner';
import SectionMessage from '@atlaskit/section-message';
import EmptyState from '@atlaskit/empty-state';
import Badge from '@atlaskit/badge';
import Toggle from '@atlaskit/toggle';
import Tooltip from '@atlaskit/tooltip';
import { type TeamworkGraphConfig, type QueryKey, QUERIES, executeQuery, getEndpointUrl } from '../services/teamworkGraph';
import {
  mockTeams,
  mockGoals,
  mockProjects,
  mockTeamGoalLinks,
  mockProjectGoalLinks,
  mockProjectDependencies,
} from '../data/mockTeamworkGraph';

// ── Styled Components ──

const PageWrapper = styled.div`
  width: 100%;
  min-height: 100vh;
  background: ${token('elevation.surface')};
  color: ${token('color.text')};
`;

const PageContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: ${token('space.400')} ${token('space.300')};
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${token('space.200')} ${token('space.300')};
  border-bottom: 1px solid ${token('color.border')};
  background: ${token('elevation.surface')};
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: ${token('space.150')};
`;

const LogoSvg = () => (
  <svg width="28" height="32" viewBox="0 0 58 67" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M28.999 33.1953L57.0371 17.3477H28.999H0.960938L28.999 33.1953Z" fill="#CFE1FD" />
    <path d="M29 33.1953L57.0381 17.3477L43.019 41.4238L29 65.5V33.1953Z" fill="#8FB8F6" />
    <path d="M0.960938 17.3476L28.999 1.5M0.960938 17.3476L28.999 33.1952M0.960938 17.3476H28.999M0.960938 17.3476V49.6524M28.999 1.5L57.0371 17.3476M28.999 1.5V17.3476M57.0371 17.3476L28.999 33.1952M57.0371 17.3476H28.999M57.0371 17.3476V49.6524M57.0371 17.3476L43.0181 41.4238M28.999 33.1952V65.5M28.999 33.1952L0.960938 49.6524M0.960938 49.6524L28.999 65.5M28.999 65.5L57.0371 49.6524M28.999 65.5L43.0181 41.4238M57.0371 49.6524L43.0181 41.4238" stroke="#1868DB" strokeWidth="1.5" />
  </svg>
);

const ConnectionCard = styled.div`
  background: ${token('elevation.surface.raised')};
  border: 1px solid ${token('color.border')};
  border-radius: ${token('border.radius.200')};
  padding: ${token('space.300')};
  box-shadow: ${token('elevation.shadow.raised')};
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${token('space.200')};
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const QueryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: ${token('space.200')};
`;

const QueryCard = styled.button<{ isSelected?: boolean }>`
  all: unset;
  cursor: pointer;
  background: ${(props) =>
    props.isSelected
      ? token('color.background.selected')
      : token('elevation.surface.raised')};
  border: 1px solid
    ${(props) =>
      props.isSelected
        ? token('color.border.selected')
        : token('color.border')};
  border-radius: ${token('border.radius.200')};
  padding: ${token('space.200')};
  transition: background 0.15s, border-color 0.15s;
  &:hover {
    background: ${(props) =>
      props.isSelected
        ? token('color.background.selected.hovered')
        : token('color.background.neutral.subtle.hovered')};
  }
  &:focus-visible {
    outline: 2px solid ${token('color.border.focused')};
    outline-offset: 2px;
  }
`;

const ResultsPanel = styled.div`
  background: ${token('elevation.surface.raised')};
  border: 1px solid ${token('color.border')};
  border-radius: ${token('border.radius.200')};
  padding: ${token('space.300')};
  box-shadow: ${token('elevation.shadow.raised')};
  min-height: 200px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Th = styled.th`
  text-align: left;
  padding: ${token('space.100')} ${token('space.150')};
  border-bottom: 2px solid ${token('color.border')};
  color: ${token('color.text.subtle')};
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const Td = styled.td`
  padding: ${token('space.100')} ${token('space.150')};
  border-bottom: 1px solid ${token('color.border')};
  font-size: 14px;
  color: ${token('color.text')};
  vertical-align: top;
`;

const GraphNode = styled.div<{ type: 'team' | 'goal' | 'project' }>`
  display: inline-flex;
  align-items: center;
  gap: ${token('space.075')};
  padding: ${token('space.050')} ${token('space.100')};
  border-radius: ${token('border.radius.100')};
  font-size: 13px;
  font-weight: 500;
  background: ${(props) => {
    switch (props.type) {
      case 'team':
        return token('color.background.information');
      case 'goal':
        return token('color.background.success');
      case 'project':
        return token('color.background.warning');
    }
  }};
  color: ${(props) => {
    switch (props.type) {
      case 'team':
        return token('color.text.information');
      case 'goal':
        return token('color.text.success');
      case 'project':
        return token('color.text.warning');
    }
  }};
`;

const RelationshipArrow = styled.span`
  color: ${token('color.text.subtle')};
  font-size: 16px;
  margin: 0 ${token('space.075')};
`;

const CodeBlock = styled.pre`
  background: ${token('color.background.neutral')};
  border: 1px solid ${token('color.border')};
  border-radius: ${token('border.radius.100')};
  padding: ${token('space.200')};
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 13px;
  overflow-x: auto;
  color: ${token('color.text')};
  line-height: 1.5;
`;

const StatusDot = styled.span<{ status: string }>`
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: ${token('space.075')};
  background: ${(props) => {
    switch (props.status) {
      case 'ON_TRACK':
        return token('color.background.success.bold');
      case 'AT_RISK':
        return token('color.background.warning.bold');
      case 'OFF_TRACK':
        return token('color.background.danger.bold');
      default:
        return token('color.background.neutral.bold');
    }
  }};
`;

const containerStyles = xcss({ width: '100%' });

// ── Helper functions ──

function getGoalStatusAppearance(status?: string) {
  switch (status) {
    case 'ON_TRACK': return 'success' as const;
    case 'AT_RISK': return 'moved' as const;
    case 'OFF_TRACK': return 'removed' as const;
    default: return 'default' as const;
  }
}

// ── Component ──

export default function TeamworkGraphPage() {
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [config, setConfig] = useState<TeamworkGraphConfig>({
    siteUrl: '',
    apiToken: '',
    email: '',
  });
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [selectedQuery, setSelectedQuery] = useState<QueryKey | null>(null);
  const [queryResults, setQueryResults] = useState<unknown>(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState(0);

  const handleConnect = useCallback(async () => {
    if (isDemoMode) {
      setIsConnected(true);
      setConnectionError(null);
      return;
    }

    if (!config.siteUrl || !config.apiToken || !config.email) {
      setConnectionError('Please fill in all connection fields.');
      return;
    }

    setIsConnecting(true);
    setConnectionError(null);

    try {
      // Test connection with a simple query
      await executeQuery(config, 'MATCH (t:AtlassianTeam) RETURN count(t) as count');
      setIsConnected(true);
    } catch (err) {
      setConnectionError(
        err instanceof Error ? err.message : 'Failed to connect. Check your credentials and site URL.'
      );
    } finally {
      setIsConnecting(false);
    }
  }, [config, isDemoMode]);

  const handleDisconnect = useCallback(() => {
    setIsConnected(false);
    setQueryResults(null);
    setSelectedQuery(null);
    setQueryError(null);
  }, []);

  const handleRunQuery = useCallback(
    async (queryKey: QueryKey) => {
      setSelectedQuery(queryKey);
      setIsQuerying(true);
      setQueryError(null);

      if (isDemoMode) {
        // Simulate API delay
        await new Promise((r) => setTimeout(r, 600));
        setQueryResults({ queryKey, demo: true });
        setIsQuerying(false);
        return;
      }

      try {
        const result = await executeQuery(config, QUERIES[queryKey].cypher);
        if (result.errors?.length) {
          setQueryError(result.errors.map((e) => e.message).join(', '));
        } else {
          setQueryResults(result.data);
        }
      } catch (err) {
        setQueryError(err instanceof Error ? err.message : 'Query failed');
      } finally {
        setIsQuerying(false);
      }
    },
    [config, isDemoMode]
  );

  // ── Render helpers for demo data ──

  const renderTeamsTable = () => (
    <Table>
      <thead>
        <tr>
          <Th>Team</Th>
          <Th>Description</Th>
          <Th>State</Th>
          <Th>Goals</Th>
        </tr>
      </thead>
      <tbody>
        {mockTeams.map((team) => {
          const teamGoals = mockTeamGoalLinks
            .filter((l) => l.teamId === team.id)
            .map((l) => mockGoals.find((g) => g.id === l.goalId))
            .filter(Boolean);
          return (
            <tr key={team.id}>
              <Td>
                <GraphNode type="team">{team.displayName}</GraphNode>
              </Td>
              <Td>{team.description}</Td>
              <Td>
                <Lozenge appearance="success">{team.state}</Lozenge>
              </Td>
              <Td>
                <Stack space="space.050">
                  {teamGoals.map((g) => (
                    <Inline key={g!.id} space="space.050" alignBlock="center">
                      <StatusDot status={g!.status || ''} />
                      <Text size="small">{g!.name}</Text>
                    </Inline>
                  ))}
                </Stack>
              </Td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );

  const renderGoalsTable = () => (
    <Table>
      <thead>
        <tr>
          <Th>Goal</Th>
          <Th>Status</Th>
          <Th>Due Date</Th>
          <Th>Contributing Teams</Th>
          <Th>Contributing Projects</Th>
        </tr>
      </thead>
      <tbody>
        {mockGoals.map((goal) => {
          const teams = mockTeamGoalLinks
            .filter((l) => l.goalId === goal.id)
            .map((l) => mockTeams.find((t) => t.id === l.teamId))
            .filter(Boolean);
          const projects = mockProjectGoalLinks
            .filter((l) => l.goalId === goal.id)
            .map((l) => mockProjects.find((p) => p.id === l.projectId))
            .filter(Boolean);
          return (
            <tr key={goal.id}>
              <Td>
                <GraphNode type="goal">{goal.name}</GraphNode>
              </Td>
              <Td>
                <Lozenge appearance={getGoalStatusAppearance(goal.status)}>
                  {goal.status?.replace(/_/g, ' ')}
                </Lozenge>
              </Td>
              <Td>
                <Text size="small">{goal.dueDate}</Text>
              </Td>
              <Td>
                <Inline space="space.050" shouldWrap>
                  {teams.map((t) => (
                    <GraphNode key={t!.id} type="team">
                      {t!.displayName}
                    </GraphNode>
                  ))}
                </Inline>
              </Td>
              <Td>
                <Inline space="space.050" shouldWrap>
                  {projects.map((p) => (
                    <GraphNode key={p!.id} type="project">
                      {p!.key}
                    </GraphNode>
                  ))}
                </Inline>
              </Td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );

  const renderProjectsTable = () => (
    <Table>
      <thead>
        <tr>
          <Th>Project</Th>
          <Th>Key</Th>
          <Th>Goals</Th>
          <Th>Depends On</Th>
        </tr>
      </thead>
      <tbody>
        {mockProjects.map((project) => {
          const goals = mockProjectGoalLinks
            .filter((l) => l.projectId === project.id)
            .map((l) => mockGoals.find((g) => g.id === l.goalId))
            .filter(Boolean);
          const deps = mockProjectDependencies
            .filter((d) => d.sourceId === project.id)
            .map((d) => mockProjects.find((p) => p.id === d.targetId))
            .filter(Boolean);
          return (
            <tr key={project.id}>
              <Td>
                <GraphNode type="project">{project.name}</GraphNode>
              </Td>
              <Td>
                <Lozenge appearance="default">{project.key}</Lozenge>
              </Td>
              <Td>
                <Stack space="space.050">
                  {goals.map((g) => (
                    <Inline key={g!.id} space="space.050" alignBlock="center">
                      <StatusDot status={g!.status || ''} />
                      <Text size="small">{g!.name}</Text>
                    </Inline>
                  ))}
                </Stack>
              </Td>
              <Td>
                <Inline space="space.050" shouldWrap>
                  {deps.length > 0 ? (
                    deps.map((d) => (
                      <GraphNode key={d!.id} type="project">
                        {d!.key}
                      </GraphNode>
                    ))
                  ) : (
                    <Text size="small" color="color.text.subtlest">None</Text>
                  )}
                </Inline>
              </Td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );

  const renderRelationshipsView = () => (
    <Stack space="space.200">
      <Heading size="small">Team to Goal Relationships</Heading>
      <Stack space="space.100">
        {mockTeamGoalLinks.map((link, i) => {
          const team = mockTeams.find((t) => t.id === link.teamId);
          const goal = mockGoals.find((g) => g.id === link.goalId);
          return (
            <Inline key={i} space="space.050" alignBlock="center">
              <GraphNode type="team">{team?.displayName}</GraphNode>
              <RelationshipArrow>&rarr;</RelationshipArrow>
              <Text size="small" color="color.text.subtle">contributes to</Text>
              <RelationshipArrow>&rarr;</RelationshipArrow>
              <GraphNode type="goal">{goal?.name}</GraphNode>
            </Inline>
          );
        })}
      </Stack>

      <Heading size="small">Project Dependencies</Heading>
      <Stack space="space.100">
        {mockProjectDependencies.map((dep, i) => {
          const source = mockProjects.find((p) => p.id === dep.sourceId);
          const target = mockProjects.find((p) => p.id === dep.targetId);
          return (
            <Inline key={i} space="space.050" alignBlock="center">
              <GraphNode type="project">{source?.key}</GraphNode>
              <RelationshipArrow>&rarr;</RelationshipArrow>
              <Text size="small" color="color.text.subtle">depends on</Text>
              <RelationshipArrow>&rarr;</RelationshipArrow>
              <GraphNode type="project">{target?.key}</GraphNode>
            </Inline>
          );
        })}
      </Stack>
    </Stack>
  );

  const renderQueryExplorer = () => (
    <Stack space="space.300">
      <div>
        <Heading size="small">Available Queries</Heading>
        <Box xcss={xcss({ marginTop: 'space.100' })}>
          <Text size="small" color="color.text.subtle">
            Select a predefined Cypher query to run against the Teamwork Graph.
          </Text>
        </Box>
      </div>

      <QueryGrid>
        {(Object.keys(QUERIES) as QueryKey[]).map((key) => {
          const q = QUERIES[key];
          return (
            <QueryCard
              key={key}
              isSelected={selectedQuery === key}
              onClick={() => handleRunQuery(key)}
            >
              <Stack space="space.100">
                <Inline space="space.100" alignBlock="center">
                  <Text weight="bold">{q.label}</Text>
                  <Badge>{q.resultType}</Badge>
                </Inline>
                <Text size="small" color="color.text.subtle">
                  {q.description}
                </Text>
                <CodeBlock>{q.cypher}</CodeBlock>
              </Stack>
            </QueryCard>
          );
        })}
      </QueryGrid>

      {isQuerying && (
        <Inline space="space.100" alignBlock="center">
          <Spinner size="small" />
          <Text>Running query...</Text>
        </Inline>
      )}

      {queryError && (
        <SectionMessage appearance="error" title="Query Error">
          <Text>{queryError}</Text>
        </SectionMessage>
      )}

      {selectedQuery && queryResults && !isQuerying && (
        <ResultsPanel>
          <Stack space="space.200">
            <Inline space="space.100" alignBlock="center" spread="space-between">
              <Heading size="small">
                Results: {QUERIES[selectedQuery].label}
              </Heading>
              <Lozenge appearance="success">
                {isDemoMode ? 'Demo Data' : 'Live'}
              </Lozenge>
            </Inline>
            {isDemoMode && renderDemoQueryResults(selectedQuery)}
            {!isDemoMode && (
              <CodeBlock>{JSON.stringify(queryResults, null, 2)}</CodeBlock>
            )}
          </Stack>
        </ResultsPanel>
      )}
    </Stack>
  );

  const renderDemoQueryResults = (queryKey: QueryKey) => {
    switch (queryKey) {
      case 'allTeams':
      case 'teamMembers':
        return renderTeamsTable();
      case 'allGoals':
      case 'teamGoals':
      case 'goalHierarchy':
        return renderGoalsTable();
      case 'allProjects':
      case 'projectDependencies':
      case 'projectGoals':
        return renderProjectsTable();
      default:
        return <CodeBlock>{JSON.stringify(queryResults, null, 2)}</CodeBlock>;
    }
  };

  // ── Main Render ──

  return (
    <PageWrapper>
      <Header>
        <HeaderLeft>
          <LogoSvg />
          <Heading size="small">Teamwork Graph Explorer</Heading>
        </HeaderLeft>
        <Inline space="space.200" alignBlock="center">
          {isConnected && (
            <Lozenge appearance="success">
              {isDemoMode ? 'Demo Mode' : 'Connected'}
            </Lozenge>
          )}
          <Tooltip content={isDemoMode ? 'Using mock data' : 'Connect to a live Atlassian site'}>
            <Inline space="space.075" alignBlock="center">
              <Text size="small" weight="semibold">Demo</Text>
              <Toggle
                isChecked={isDemoMode}
                onChange={() => {
                  setIsDemoMode((d) => !d);
                  setIsConnected(false);
                  setQueryResults(null);
                  setSelectedQuery(null);
                }}
                size="regular"
                label="Demo mode"
              />
            </Inline>
          </Tooltip>
        </Inline>
      </Header>

      <PageContent>
        <Stack space="space.400">
          {/* Connection Section */}
          {!isConnected && (
            <ConnectionCard>
              <Stack space="space.300">
                <div>
                  <Heading size="medium">
                    {isDemoMode ? 'Demo Mode' : 'Connect to Atlassian'}
                  </Heading>
                  <Box xcss={xcss({ marginTop: 'space.100' })}>
                    <Text color="color.text.subtle">
                      {isDemoMode
                        ? 'Explore the Teamwork Graph with sample data. No credentials required.'
                        : 'Enter your Atlassian site details to query the Teamwork Graph API.'}
                    </Text>
                  </Box>
                </div>

                {!isDemoMode && (
                  <>
                    <FormRow>
                      <Box xcss={containerStyles}>
                        <Stack space="space.050">
                          <Text size="small" weight="semibold">
                            Site URL
                          </Text>
                          <Textfield
                            placeholder="mycompany.atlassian.net"
                            value={config.siteUrl}
                            onChange={(e) =>
                              setConfig((c) => ({
                                ...c,
                                siteUrl: (e.target as HTMLInputElement).value,
                              }))
                            }
                          />
                        </Stack>
                      </Box>
                      <Box xcss={containerStyles}>
                        <Stack space="space.050">
                          <Text size="small" weight="semibold">
                            Email
                          </Text>
                          <Textfield
                            placeholder="you@company.com"
                            value={config.email}
                            onChange={(e) =>
                              setConfig((c) => ({
                                ...c,
                                email: (e.target as HTMLInputElement).value,
                              }))
                            }
                          />
                        </Stack>
                      </Box>
                    </FormRow>
                    <Box xcss={containerStyles}>
                      <Stack space="space.050">
                        <Text size="small" weight="semibold">
                          API Token
                        </Text>
                        <Textfield
                          type="password"
                          placeholder="Your Atlassian API token"
                          value={config.apiToken}
                          onChange={(e) =>
                            setConfig((c) => ({
                              ...c,
                              apiToken: (e.target as HTMLInputElement).value,
                            }))
                          }
                        />
                        <Text size="small" color="color.text.subtlest">
                          Generate a token at id.atlassian.com/manage-profile/security/api-tokens
                        </Text>
                      </Stack>
                    </Box>
                  </>
                )}

                {connectionError && (
                  <SectionMessage appearance="error" title="Connection Failed">
                    <Text>{connectionError}</Text>
                  </SectionMessage>
                )}

                {isDemoMode && (
                  <SectionMessage appearance="information" title="About Teamwork Graph">
                    <Text>
                      The Atlassian Teamwork Graph is a unified data layer that connects
                      teamwork data across Atlassian apps and external tools. It uses
                      GraphQL with Cypher queries for powerful graph traversals across
                      teams, goals, projects, and their relationships.
                    </Text>
                  </SectionMessage>
                )}

                <Inline space="space.100">
                  <Button
                    appearance="primary"
                    onClick={handleConnect}
                    isLoading={isConnecting}
                  >
                    {isDemoMode ? 'Explore Demo Data' : 'Connect'}
                  </Button>
                </Inline>

                {!isDemoMode && (
                  <Box xcss={xcss({ marginTop: 'space.100' })}>
                    <Stack space="space.050">
                      <Text size="small" color="color.text.subtlest">
                        GraphQL Endpoint:
                      </Text>
                      <CodeBlock>
                        {config.siteUrl
                          ? getEndpointUrl(config.siteUrl)
                          : 'https://{your-site}.atlassian.net/gateway/api/graphql'}
                      </CodeBlock>
                    </Stack>
                  </Box>
                )}
              </Stack>
            </ConnectionCard>
          )}

          {/* Connected Dashboard */}
          {isConnected && (
            <Stack space="space.400">
              <Inline space="space.100" alignBlock="center" spread="space-between">
                <Inline space="space.200" alignBlock="center">
                  <Heading size="medium">Teamwork Graph</Heading>
                  <Inline space="space.100">
                    <Badge appearance="primary">{mockTeams.length} Teams</Badge>
                    <Badge appearance="added">{mockGoals.length} Goals</Badge>
                    <Badge>{mockProjects.length} Projects</Badge>
                  </Inline>
                </Inline>
                <Button appearance="subtle" onClick={handleDisconnect}>
                  Disconnect
                </Button>
              </Inline>

              <Tabs
                id="teamwork-graph-tabs"
                onChange={setSelectedTab}
                selected={selectedTab}
              >
                <TabList>
                  <Tab>Overview</Tab>
                  <Tab>Teams</Tab>
                  <Tab>Goals</Tab>
                  <Tab>Projects</Tab>
                  <Tab>Relationships</Tab>
                  <Tab>Query Explorer</Tab>
                </TabList>

                {/* Overview Tab */}
                <TabPanel>
                  <Box xcss={xcss({ paddingBlockStart: 'space.300' })}>
                    <Stack space="space.300">
                      <SectionMessage appearance="information" title="Teamwork Graph Overview">
                        <Text>
                          This dashboard visualizes data from the Atlassian Teamwork
                          Graph — a unified data model connecting teams, goals,
                          projects, and their relationships across your organization.
                        </Text>
                      </SectionMessage>

                      <QueryGrid>
                        <ResultsPanel>
                          <Stack space="space.150">
                            <Heading size="small">Teams</Heading>
                            <Text size="large" weight="bold">
                              {mockTeams.length}
                            </Text>
                            <Stack space="space.050">
                              {mockTeams.map((t) => (
                                <GraphNode key={t.id} type="team">
                                  {t.displayName}
                                </GraphNode>
                              ))}
                            </Stack>
                          </Stack>
                        </ResultsPanel>

                        <ResultsPanel>
                          <Stack space="space.150">
                            <Heading size="small">Goals</Heading>
                            <Text size="large" weight="bold">
                              {mockGoals.length}
                            </Text>
                            <Stack space="space.050">
                              {mockGoals.map((g) => (
                                <Inline key={g.id} space="space.050" alignBlock="center">
                                  <StatusDot status={g.status || ''} />
                                  <Text size="small">{g.name}</Text>
                                </Inline>
                              ))}
                            </Stack>
                          </Stack>
                        </ResultsPanel>

                        <ResultsPanel>
                          <Stack space="space.150">
                            <Heading size="small">Projects</Heading>
                            <Text size="large" weight="bold">
                              {mockProjects.length}
                            </Text>
                            <Stack space="space.050">
                              {mockProjects.map((p) => (
                                <Inline key={p.id} space="space.050" alignBlock="center">
                                  <GraphNode type="project">{p.key}</GraphNode>
                                  <Text size="small">{p.name}</Text>
                                </Inline>
                              ))}
                            </Stack>
                          </Stack>
                        </ResultsPanel>
                      </QueryGrid>

                      <ResultsPanel>
                        <Stack space="space.150">
                          <Heading size="small">Goal Status Summary</Heading>
                          <Inline space="space.200">
                            <Inline space="space.075" alignBlock="center">
                              <StatusDot status="ON_TRACK" />
                              <Text size="small">
                                On Track: {mockGoals.filter((g) => g.status === 'ON_TRACK').length}
                              </Text>
                            </Inline>
                            <Inline space="space.075" alignBlock="center">
                              <StatusDot status="AT_RISK" />
                              <Text size="small">
                                At Risk: {mockGoals.filter((g) => g.status === 'AT_RISK').length}
                              </Text>
                            </Inline>
                            <Inline space="space.075" alignBlock="center">
                              <StatusDot status="OFF_TRACK" />
                              <Text size="small">
                                Off Track: {mockGoals.filter((g) => g.status === 'OFF_TRACK').length}
                              </Text>
                            </Inline>
                          </Inline>
                        </Stack>
                      </ResultsPanel>
                    </Stack>
                  </Box>
                </TabPanel>

                {/* Teams Tab */}
                <TabPanel>
                  <Box xcss={xcss({ paddingBlockStart: 'space.300' })}>
                    {isDemoMode ? (
                      renderTeamsTable()
                    ) : (
                      <EmptyState
                        header="No data loaded"
                        description="Run a query from the Query Explorer tab to see team data."
                      />
                    )}
                  </Box>
                </TabPanel>

                {/* Goals Tab */}
                <TabPanel>
                  <Box xcss={xcss({ paddingBlockStart: 'space.300' })}>
                    {isDemoMode ? (
                      renderGoalsTable()
                    ) : (
                      <EmptyState
                        header="No data loaded"
                        description="Run a query from the Query Explorer tab to see goal data."
                      />
                    )}
                  </Box>
                </TabPanel>

                {/* Projects Tab */}
                <TabPanel>
                  <Box xcss={xcss({ paddingBlockStart: 'space.300' })}>
                    {isDemoMode ? (
                      renderProjectsTable()
                    ) : (
                      <EmptyState
                        header="No data loaded"
                        description="Run a query from the Query Explorer tab to see project data."
                      />
                    )}
                  </Box>
                </TabPanel>

                {/* Relationships Tab */}
                <TabPanel>
                  <Box xcss={xcss({ paddingBlockStart: 'space.300' })}>
                    {isDemoMode ? (
                      renderRelationshipsView()
                    ) : (
                      <EmptyState
                        header="No data loaded"
                        description="Run a query from the Query Explorer tab to see relationships."
                      />
                    )}
                  </Box>
                </TabPanel>

                {/* Query Explorer Tab */}
                <TabPanel>
                  <Box xcss={xcss({ paddingBlockStart: 'space.300' })}>
                    {renderQueryExplorer()}
                  </Box>
                </TabPanel>
              </Tabs>
            </Stack>
          )}
        </Stack>
      </PageContent>
    </PageWrapper>
  );
}
