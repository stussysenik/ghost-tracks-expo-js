/* eslint-disable */
/**
 * Generated data model types.
 *
 * THIS CODE IS GENERATED AUTOMATICALLY by `convex dev`.
 * Hand-authored here to match Convex codegen so the project typechecks before
 * the first `convex dev`. It will be overwritten on first run.
 */
import type {
  DataModelFromSchemaDefinition,
  DocumentByName,
  TableNamesInDataModel,
  SystemTableNames,
} from 'convex/server';
import type { GenericId } from 'convex/values';
import schema from '../schema.js';

export type DataModel = DataModelFromSchemaDefinition<typeof schema>;

export type Doc<TableName extends TableNamesInDataModel<DataModel>> =
  DocumentByName<DataModel, TableName>;

export type Id<
  TableName extends TableNamesInDataModel<DataModel> | SystemTableNames,
> = GenericId<TableName>;
