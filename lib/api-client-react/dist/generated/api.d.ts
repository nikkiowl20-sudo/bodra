import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import type { CreateMeasurementBody, CreateWeightLogBody, DashboardSummary, Goals, HealthStatus, ListMeasurementsParams, ListWeightLogsParams, Measurement, StreakInfo, UpdateGoalsBody, UpdateUserProfileBody, UserProfile, WeeklyProgress, WeightLog } from "./api.schemas";
import { customFetch } from "../custom-fetch";
import type { ErrorType, BodyType } from "../custom-fetch";
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
/**
 * @summary Health check
 */
export declare const getHealthCheckUrl: () => string;
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Get current user profile
 */
export declare const getGetUserProfileUrl: () => string;
export declare const getUserProfile: (options?: RequestInit) => Promise<UserProfile>;
export declare const getGetUserProfileQueryKey: () => readonly ["/api/users/profile"];
export declare const getGetUserProfileQueryOptions: <TData = Awaited<ReturnType<typeof getUserProfile>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getUserProfile>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getUserProfile>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetUserProfileQueryResult = NonNullable<Awaited<ReturnType<typeof getUserProfile>>>;
export type GetUserProfileQueryError = ErrorType<void>;
/**
 * @summary Get current user profile
 */
export declare function useGetUserProfile<TData = Awaited<ReturnType<typeof getUserProfile>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getUserProfile>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Update user profile
 */
export declare const getUpdateUserProfileUrl: () => string;
export declare const updateUserProfile: (updateUserProfileBody: UpdateUserProfileBody, options?: RequestInit) => Promise<UserProfile>;
export declare const getUpdateUserProfileMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateUserProfile>>, TError, {
        data: BodyType<UpdateUserProfileBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateUserProfile>>, TError, {
    data: BodyType<UpdateUserProfileBody>;
}, TContext>;
export type UpdateUserProfileMutationResult = NonNullable<Awaited<ReturnType<typeof updateUserProfile>>>;
export type UpdateUserProfileMutationBody = BodyType<UpdateUserProfileBody>;
export type UpdateUserProfileMutationError = ErrorType<unknown>;
/**
 * @summary Update user profile
 */
export declare const useUpdateUserProfile: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateUserProfile>>, TError, {
        data: BodyType<UpdateUserProfileBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateUserProfile>>, TError, {
    data: BodyType<UpdateUserProfileBody>;
}, TContext>;
/**
 * @summary List weight logs for current user
 */
export declare const getListWeightLogsUrl: (params?: ListWeightLogsParams) => string;
export declare const listWeightLogs: (params?: ListWeightLogsParams, options?: RequestInit) => Promise<WeightLog[]>;
export declare const getListWeightLogsQueryKey: (params?: ListWeightLogsParams) => readonly ["/api/weight-logs", ...ListWeightLogsParams[]];
export declare const getListWeightLogsQueryOptions: <TData = Awaited<ReturnType<typeof listWeightLogs>>, TError = ErrorType<unknown>>(params?: ListWeightLogsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listWeightLogs>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listWeightLogs>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListWeightLogsQueryResult = NonNullable<Awaited<ReturnType<typeof listWeightLogs>>>;
export type ListWeightLogsQueryError = ErrorType<unknown>;
/**
 * @summary List weight logs for current user
 */
export declare function useListWeightLogs<TData = Awaited<ReturnType<typeof listWeightLogs>>, TError = ErrorType<unknown>>(params?: ListWeightLogsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listWeightLogs>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Log a new weight entry
 */
export declare const getCreateWeightLogUrl: () => string;
export declare const createWeightLog: (createWeightLogBody: CreateWeightLogBody, options?: RequestInit) => Promise<WeightLog>;
export declare const getCreateWeightLogMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createWeightLog>>, TError, {
        data: BodyType<CreateWeightLogBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createWeightLog>>, TError, {
    data: BodyType<CreateWeightLogBody>;
}, TContext>;
export type CreateWeightLogMutationResult = NonNullable<Awaited<ReturnType<typeof createWeightLog>>>;
export type CreateWeightLogMutationBody = BodyType<CreateWeightLogBody>;
export type CreateWeightLogMutationError = ErrorType<unknown>;
/**
 * @summary Log a new weight entry
 */
export declare const useCreateWeightLog: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createWeightLog>>, TError, {
        data: BodyType<CreateWeightLogBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createWeightLog>>, TError, {
    data: BodyType<CreateWeightLogBody>;
}, TContext>;
/**
 * @summary Delete a weight log
 */
export declare const getDeleteWeightLogUrl: (id: number) => string;
export declare const deleteWeightLog: (id: number, options?: RequestInit) => Promise<void>;
export declare const getDeleteWeightLogMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteWeightLog>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteWeightLog>>, TError, {
    id: number;
}, TContext>;
export type DeleteWeightLogMutationResult = NonNullable<Awaited<ReturnType<typeof deleteWeightLog>>>;
export type DeleteWeightLogMutationError = ErrorType<unknown>;
/**
 * @summary Delete a weight log
 */
export declare const useDeleteWeightLog: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteWeightLog>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof deleteWeightLog>>, TError, {
    id: number;
}, TContext>;
/**
 * @summary List measurement entries for current user
 */
export declare const getListMeasurementsUrl: (params?: ListMeasurementsParams) => string;
export declare const listMeasurements: (params?: ListMeasurementsParams, options?: RequestInit) => Promise<Measurement[]>;
export declare const getListMeasurementsQueryKey: (params?: ListMeasurementsParams) => readonly ["/api/measurements", ...ListMeasurementsParams[]];
export declare const getListMeasurementsQueryOptions: <TData = Awaited<ReturnType<typeof listMeasurements>>, TError = ErrorType<unknown>>(params?: ListMeasurementsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listMeasurements>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listMeasurements>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListMeasurementsQueryResult = NonNullable<Awaited<ReturnType<typeof listMeasurements>>>;
export type ListMeasurementsQueryError = ErrorType<unknown>;
/**
 * @summary List measurement entries for current user
 */
export declare function useListMeasurements<TData = Awaited<ReturnType<typeof listMeasurements>>, TError = ErrorType<unknown>>(params?: ListMeasurementsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listMeasurements>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Log a new measurement entry
 */
export declare const getCreateMeasurementUrl: () => string;
export declare const createMeasurement: (createMeasurementBody: CreateMeasurementBody, options?: RequestInit) => Promise<Measurement>;
export declare const getCreateMeasurementMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createMeasurement>>, TError, {
        data: BodyType<CreateMeasurementBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createMeasurement>>, TError, {
    data: BodyType<CreateMeasurementBody>;
}, TContext>;
export type CreateMeasurementMutationResult = NonNullable<Awaited<ReturnType<typeof createMeasurement>>>;
export type CreateMeasurementMutationBody = BodyType<CreateMeasurementBody>;
export type CreateMeasurementMutationError = ErrorType<unknown>;
/**
 * @summary Log a new measurement entry
 */
export declare const useCreateMeasurement: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createMeasurement>>, TError, {
        data: BodyType<CreateMeasurementBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createMeasurement>>, TError, {
    data: BodyType<CreateMeasurementBody>;
}, TContext>;
/**
 * @summary Delete a measurement entry
 */
export declare const getDeleteMeasurementUrl: (id: number) => string;
export declare const deleteMeasurement: (id: number, options?: RequestInit) => Promise<void>;
export declare const getDeleteMeasurementMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteMeasurement>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteMeasurement>>, TError, {
    id: number;
}, TContext>;
export type DeleteMeasurementMutationResult = NonNullable<Awaited<ReturnType<typeof deleteMeasurement>>>;
export type DeleteMeasurementMutationError = ErrorType<unknown>;
/**
 * @summary Delete a measurement entry
 */
export declare const useDeleteMeasurement: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteMeasurement>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof deleteMeasurement>>, TError, {
    id: number;
}, TContext>;
/**
 * @summary Get user goals
 */
export declare const getGetGoalsUrl: () => string;
export declare const getGoals: (options?: RequestInit) => Promise<Goals>;
export declare const getGetGoalsQueryKey: () => readonly ["/api/goals"];
export declare const getGetGoalsQueryOptions: <TData = Awaited<ReturnType<typeof getGoals>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getGoals>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getGoals>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetGoalsQueryResult = NonNullable<Awaited<ReturnType<typeof getGoals>>>;
export type GetGoalsQueryError = ErrorType<void>;
/**
 * @summary Get user goals
 */
export declare function useGetGoals<TData = Awaited<ReturnType<typeof getGoals>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getGoals>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Set or update user goals
 */
export declare const getUpdateGoalsUrl: () => string;
export declare const updateGoals: (updateGoalsBody: UpdateGoalsBody, options?: RequestInit) => Promise<Goals>;
export declare const getUpdateGoalsMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateGoals>>, TError, {
        data: BodyType<UpdateGoalsBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateGoals>>, TError, {
    data: BodyType<UpdateGoalsBody>;
}, TContext>;
export type UpdateGoalsMutationResult = NonNullable<Awaited<ReturnType<typeof updateGoals>>>;
export type UpdateGoalsMutationBody = BodyType<UpdateGoalsBody>;
export type UpdateGoalsMutationError = ErrorType<unknown>;
/**
 * @summary Set or update user goals
 */
export declare const useUpdateGoals: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateGoals>>, TError, {
        data: BodyType<UpdateGoalsBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateGoals>>, TError, {
    data: BodyType<UpdateGoalsBody>;
}, TContext>;
/**
 * @summary Get dashboard summary stats
 */
export declare const getGetDashboardSummaryUrl: () => string;
export declare const getDashboardSummary: (options?: RequestInit) => Promise<DashboardSummary>;
export declare const getGetDashboardSummaryQueryKey: () => readonly ["/api/dashboard/summary"];
export declare const getGetDashboardSummaryQueryOptions: <TData = Awaited<ReturnType<typeof getDashboardSummary>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetDashboardSummaryQueryResult = NonNullable<Awaited<ReturnType<typeof getDashboardSummary>>>;
export type GetDashboardSummaryQueryError = ErrorType<unknown>;
/**
 * @summary Get dashboard summary stats
 */
export declare function useGetDashboardSummary<TData = Awaited<ReturnType<typeof getDashboardSummary>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Get weekly progress summary
 */
export declare const getGetWeeklyProgressUrl: () => string;
export declare const getWeeklyProgress: (options?: RequestInit) => Promise<WeeklyProgress>;
export declare const getGetWeeklyProgressQueryKey: () => readonly ["/api/dashboard/weekly-progress"];
export declare const getGetWeeklyProgressQueryOptions: <TData = Awaited<ReturnType<typeof getWeeklyProgress>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWeeklyProgress>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getWeeklyProgress>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetWeeklyProgressQueryResult = NonNullable<Awaited<ReturnType<typeof getWeeklyProgress>>>;
export type GetWeeklyProgressQueryError = ErrorType<unknown>;
/**
 * @summary Get weekly progress summary
 */
export declare function useGetWeeklyProgress<TData = Awaited<ReturnType<typeof getWeeklyProgress>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWeeklyProgress>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Get logging streak info
 */
export declare const getGetStreakUrl: () => string;
export declare const getStreak: (options?: RequestInit) => Promise<StreakInfo>;
export declare const getGetStreakQueryKey: () => readonly ["/api/dashboard/streak"];
export declare const getGetStreakQueryOptions: <TData = Awaited<ReturnType<typeof getStreak>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getStreak>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getStreak>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetStreakQueryResult = NonNullable<Awaited<ReturnType<typeof getStreak>>>;
export type GetStreakQueryError = ErrorType<unknown>;
/**
 * @summary Get logging streak info
 */
export declare function useGetStreak<TData = Awaited<ReturnType<typeof getStreak>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getStreak>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export {};
//# sourceMappingURL=api.d.ts.map