// Teamwork Graph API service
// Uses GraphQL endpoint with Cypher queries for graph traversal
// Docs: https://developer.atlassian.com/platform/teamwork-graph/

export interface TeamworkGraphConfig {
  siteUrl: string; // e.g. "mycompany.atlassian.net"
  apiToken: string;
  email: string;
}

export interface GraphQueryResult<T = unknown> {
  data?: {
    cypherQuery?: {
      edges: Array<{
        node: {
          columns: Array<{
            key: string;
            value: T;
          }>;
        };
      }>;
    };
  };
  errors?: Array<{ message: string }>;
}

// Core object types from the Teamwork Graph schema
export interface AtlassianTeam {
  id: string;
  displayName: string;
  description?: string;
  state?: string;
  organizationId?: string;
}

export interface AtlassianGoal {
  id: string;
  name: string;
  description?: string;
  status?: string;
  dueDate?: string;
  phase?: string;
}

export interface AtlassianProject {
  id: string;
  name: string;
  key?: string;
  description?: string;
  projectTypeKey?: string;
}

export interface AtlassianWorkItem {
  id: string;
  summary: string;
  status?: string;
  priority?: string;
  assignee?: string;
  type?: string;
}

export interface CypherNodeList<T> {
  __typename: 'CypherQueryResultListNode';
  nodes: Array<{
    id: string;
    data: T & { __typename: string };
  }>;
}

// Predefined Cypher queries for common graph traversals
export const QUERIES = {
  allTeams: {
    label: 'All Teams',
    description: 'Fetch all teams in the organization',
    cypher: `MATCH (team:AtlassianTeam) RETURN collect(distinct team) as teams`,
    resultType: 'AtlassianTeam' as const,
  },
  allGoals: {
    label: 'All Goals',
    description: 'Fetch all organizational goals',
    cypher: `MATCH (goal:AtlassianGoal) RETURN collect(distinct goal) as goals`,
    resultType: 'AtlassianGoal' as const,
  },
  allProjects: {
    label: 'All Projects',
    description: 'Fetch all projects',
    cypher: `MATCH (project:AtlassianProject) RETURN collect(distinct project) as projects`,
    resultType: 'AtlassianProject' as const,
  },
  teamGoals: {
    label: 'Team Goals',
    description: 'Find goals that teams contribute to',
    cypher: `MATCH (team:AtlassianTeam)-[:team_contributes_to_goal]->(goal:AtlassianGoal) RETURN team, collect(distinct goal) as goals`,
    resultType: 'AtlassianGoal' as const,
  },
  projectDependencies: {
    label: 'Project Dependencies',
    description: 'Find dependencies between projects',
    cypher: `MATCH (p1:AtlassianProject)-[:project_depends_on_project]->(p2:AtlassianProject) RETURN p1 as source, collect(distinct p2) as dependencies`,
    resultType: 'AtlassianProject' as const,
  },
  teamMembers: {
    label: 'Team Members',
    description: 'Find users in teams',
    cypher: `MATCH (user:AtlassianUser)-[:user_is_in_team]->(team:AtlassianTeam) RETURN team, collect(distinct user) as members`,
    resultType: 'AtlassianTeam' as const,
  },
  goalHierarchy: {
    label: 'Goal Hierarchy',
    description: 'Find parent-child goal relationships',
    cypher: `MATCH (parent:AtlassianGoal)-[:goal_has_child_goal]->(child:AtlassianGoal) RETURN parent, collect(distinct child) as children`,
    resultType: 'AtlassianGoal' as const,
  },
  projectGoals: {
    label: 'Project to Goal Links',
    description: 'Find which goals projects contribute to',
    cypher: `MATCH (project:AtlassianProject)-[:project_contributes_to_goal]->(goal:AtlassianGoal) RETURN project, collect(distinct goal) as goals`,
    resultType: 'AtlassianGoal' as const,
  },
} as const;

export type QueryKey = keyof typeof QUERIES;

function buildGraphQLQuery(cypherQuery: string): string {
  return JSON.stringify({
    query: `query teamworkGraphQuery($cypherQuery: String!, $params: CypherRequestParams) {
      cypherQuery(query: $cypherQuery, params: $params) {
        edges {
          node {
            columns {
              key
              value {
                __typename
                ... on CypherQueryResultListNode {
                  nodes {
                    id
                    data {
                      __typename
                      ... on AtlassianTeam {
                        id
                        displayName
                      }
                      ... on AtlassianGoal {
                        id
                        name
                      }
                      ... on AtlassianProject {
                        id
                        name
                      }
                    }
                  }
                }
                ... on CypherQueryResultNode {
                  id
                  data {
                    __typename
                    ... on AtlassianTeam {
                      id
                      displayName
                    }
                    ... on AtlassianGoal {
                      id
                      name
                    }
                    ... on AtlassianProject {
                      id
                      name
                    }
                  }
                }
              }
            }
          }
        }
      }
    }`,
    variables: {
      cypherQuery,
      params: {},
    },
  });
}

export async function executeQuery(
  config: TeamworkGraphConfig,
  cypherQuery: string
): Promise<GraphQueryResult> {
  const endpoint = `https://${config.siteUrl}/gateway/api/graphql`;
  const authHeader = btoa(`${config.email}:${config.apiToken}`);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${authHeader}`,
    },
    body: buildGraphQLQuery(cypherQuery),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export function getEndpointUrl(siteUrl: string): string {
  return `https://${siteUrl}/gateway/api/graphql`;
}
