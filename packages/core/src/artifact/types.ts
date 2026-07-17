/**
 * 统一的 Artifact 类型定义 —— 所有模块的契约源头。
 *
 * 三类 artifact（spec / change / skill / workflow）共享同样的物理形态：
 *   YAML frontmatter + 结构化 Markdown 正文。
 * 不同 artifact 的 frontmatter 字段不同，由各自 schema 约束。
 */

/** artifact 的逻辑种类 */
export type ArtifactKind = 'spec' | 'change' | 'skill' | 'workflow' | 'session';

/** artifact 的 schema 标识，形如 "spec@1" */
export type SchemaRef = `${ArtifactKind}@${number}`;

/** 从磁盘读出的原始 artifact，未经 schema 校验 */
export interface RawArtifact {
  /** 绝对路径 */
  path: string;
  /** 相对项目根的路径（用于报错） */
  relativePath: string;
  kind: ArtifactKind;
  /** frontmatter 原始对象（可能含任意字段） */
  frontmatter: Record<string, unknown>;
  /** 正文（去掉 frontmatter 后的 markdown） */
  body: string;
}

/** 解析并校验后的 artifact（具体形态由各 schema 决定） */
export interface LoadedArtifact {
  path: string;
  relativePath: string;
  kind: ArtifactKind;
  /** 校验后的 frontmatter（类型已收敛） */
  frontmatter: Record<string, unknown>;
  body: string;
  /** 该 artifact 在 DAG 中的稳定 id（spec.id / skill.name / workflow.name 等） */
  id: string;
}

/** DAG 中的一条有向边：source -> target */
export interface GraphEdge {
  source: string;
  target: string;
  /** 这条边来自哪类引用，便于报错定位 */
  reason: EdgeReason;
  /** 来源 artifact 的相对路径，便于定位 */
  fromPath: string;
}

export type EdgeReason =
  | 'spec.requires' // spec 依赖另一个 spec
  | 'change.target-spec' // change 作用于某 spec
  | 'session.target-spec' // session 针对某 spec
  | 'skill.applies-to' // skill 适用于某 spec 的需求
  | 'workflow.uses-skill' // workflow 调用某 skill
  | 'workflow.uses-command'; // workflow 调用某命令

/** 全局依赖图 */
export interface DependencyGraph {
  /** 所有已注册的 artifact id -> kind */
  nodes: Map<string, ArtifactKind>;
  edges: GraphEdge[];
}

/** 校验错误，供 --json 输出和人类阅读 */
export interface ValidationError {
  code: ValidationErrorCode;
  message: string;
  /** 出错的 artifact 相对路径（若可定位） */
  path?: string;
  /** 出错的 artifact id（若可定位） */
  artifactId?: string;
  /** 引用的目标 id（悬空引用时） */
  ref?: string;
}

export type ValidationErrorCode =
  | 'INVALID_FRONTMATTER' // frontmatter 格式/字段不合法
  | 'MISSING_SECTION' // 正文缺少必要 section（如 spec 缺 Requirements）
  | 'MALFORMED_HEADING' // 标题层级不对（如 scenario 必须用 ####）
  | 'DANGLING_REF' // 引用了不存在的 artifact
  | 'CYCLE' // 检测到循环依赖
  | 'DUPLICATE_ID'; // id 重复
