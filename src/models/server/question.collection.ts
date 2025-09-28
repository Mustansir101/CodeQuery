// question table schema
import { IndexType, Permission } from "node-appwrite";
import { db, questionCollection } from "@/models/name";
import { databases } from "@/models/server/config";

// two types of role, users(signed in) and any
export default async function createQuestionCollection() {
  await databases.createCollection(db, questionCollection, questionCollection, [
    Permission.read("any"),
    Permission.read("users"),
    Permission.create("users"),
    Permission.update("users"),
    Permission.delete("users"),
  ]);
  console.log("Question collection created");

  // creating attributes
  await Promise.all([
    databases.createStringAttribute(db, questionCollection, "title", 200, true),
    databases.createStringAttribute(
      db,
      questionCollection,
      "content",
      10000,
      true
    ),
    databases.createStringAttribute(
      db,
      questionCollection,
      "authorId",
      80,
      true
    ),
    databases.createStringAttribute(
      db,
      questionCollection,
      "tags",
      80,
      true,
      undefined,
      true
    ),
    databases.createStringAttribute(
      db,
      questionCollection,
      "attachmentId",
      50,
      false
    ),
  ]);
  console.log("Question attributes created");

  // creating indexes (create them manually in Appwrite console)
  // await Promise.all([
  //   databases.createIndex(db, questionCollection, "idx_title", IndexType.Fulltext, ["title"], ["ASC"]),
  //   databases.createIndex(db, questionCollection, "idx_content", IndexType.Fulltext, ["content"], ["ASC"])
  // ]);
  // console.log("Question indexes created");
}
