import {
  TopicRepository,
  StudyContentRepository,
  AppKnowledgeRepository,
  ConversationRepository,
} from "../types";
import { TOPICS, STUDY_DIAGNOSTICS } from "./knowledge";
import { APP_RECORDS, COMMANDS } from "./commands";
import { createConversation } from "../engine/context";
import { tokens } from "../engine/normalize";

export const topicRepository: TopicRepository = {
  all: () => TOPICS.filter((r) => r.type === "topic"),
  find(query) {
    const terms = tokens(query);
    return this.all().filter((r) =>
      terms.some((t) =>
        tokens(`${r.title} ${r.keywords.join(" ")}`).includes(t),
      ),
    );
  },
};
export const studyRepository: StudyContentRepository = {
  all: () => TOPICS.filter((r) => r.type === "study"),
  diagnostics: () => [...STUDY_DIAGNOSTICS],
};
export const appKnowledgeRepository: AppKnowledgeRepository = {
  all: () => [...APP_RECORDS],
  commands: () => [...COMMANDS],
};
/** Each consumer gets its own session. No persistent or remote chat storage. */
export function conversationRepository(): ConversationRepository {
  let session: ReturnType<typeof createConversation> | undefined;
  return {
    create(translation) {
      session = createConversation(translation);
      return session;
    },
    clear() {
      session = undefined;
    },
  };
}
