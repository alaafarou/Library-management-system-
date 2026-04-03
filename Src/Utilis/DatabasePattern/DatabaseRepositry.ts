import { DeepPartial, EntityTarget, FindOneOptions, FindOptionsOrder, FindOptionsRelations, FindOptionsSelect, FindOptionsWhere, ObjectLiteral, QueryDeepPartialEntity, Repository, SaveOptions, UpdateResult } from "typeorm";
import { AppDataSource } from "../DBconnection";

export abstract class DatabaseRepositry<TDocument extends ObjectLiteral> {
    private readonly entityTarget: EntityTarget<TDocument>;

    constructor(entity: EntityTarget<TDocument>) {
        this.entityTarget = entity;
    }

    /** Lazy: services are often constructed at import time, before `DBconnection()` runs. */
    protected get model(): Repository<TDocument> {
        if (!AppDataSource?.isInitialized) {
            throw new Error("AppDataSource is not initialized. Call DBconnection() first.");
        }
        return AppDataSource.getRepository(this.entityTarget);
    }

    async findOne({
        filter,
        select,
        options,
    }: {
        filter: FindOptionsWhere<TDocument>
        select?: FindOptionsSelect<TDocument>
        options?: FindOneOptions<TDocument>
    }): Promise<TDocument | null> {
        return await this.model.findOne({
            ...(options ?? {}),
            where: filter,
            ...(select ? { select } : {}),
        });
    }

    async find({
        filter,
        select,
        options,
    }: {
        filter: FindOptionsWhere<TDocument>
        select?: FindOptionsSelect<TDocument>
        options?: FindOneOptions<TDocument>
    }): Promise<TDocument[] | null> {
        return await this.model.find({
            ...(options ?? {}),
            where: filter,
            ...(select ? { select } : {}),
        });
    }

    async create({
        data,
        options,
    }: {
        data: DeepPartial<TDocument>[];
        options?: SaveOptions;
    }): Promise<TDocument[]> {
        const entities = this.model.create(data);
        return await this.model.save(entities, options);
    }

    async findOneAndupdate({
        filter,
        update,
        options,
    }: {
        filter: FindOptionsWhere<TDocument>;
        update: QueryDeepPartialEntity<TDocument>;
        options?: { new?: boolean };
    }): Promise<TDocument | null> {
        const current = await this.model.findOne({ where: filter });
        if (!current) {
            return null;
        }

        const result: UpdateResult = await this.model.update(filter, update);
        if (!result.affected) {
            return null;
        }

        if (options?.new) {
            return await this.model.findOne({ where: filter });
        }
        return current;
    }



    async paginate({
        filter = {},
        page = 1,
        size = 10,
        order,
        relations = {},
    }: {
        filter?: FindOptionsWhere<TDocument>;
        page?: number;
        size?: number;
        order?: FindOptionsOrder<TDocument>;
        relations?: FindOptionsRelations<TDocument>;
    }): Promise<{
        result: TDocument[];
        countdoc: number;
        pages: number;
        currentpage: number;
        size: number;
    }> {
        const pageNum = Math.max(1, Math.floor(Number(page)) || 1);
        const pageSize = Math.max(1, Math.min(100, Math.floor(Number(size)) || 10));
        const skip = (pageNum - 1) * pageSize;

        const sortOrder =
            order ?? ({ id: "DESC" } as unknown as FindOptionsOrder<TDocument>);

        const countdoc = await this.model.count({ where: filter });
        const pages = Math.max(1, Math.ceil(countdoc / pageSize));

        const result = await this.model.find({
            where: filter,
            relations,
            skip,
            take: pageSize,
            order: sortOrder,
        });

        return {
            result,
            countdoc,
            pages,
            currentpage: pageNum,
            size: pageSize,
        };
    }

    // returns rows for SELECT
    async rawQuery<T = any>(sql: string, params: any[] = []): Promise<T[]> {
        return await this.model.manager.query(sql, params);
    }

    // returns affected rows for INSERT/UPDATE/DELETE (optional helper)
    async rawExecute(sql: string, params: any[] = []): Promise<void> {
        await this.model.manager.query(sql, params);
    }




}
