import { beforeEach, describe, expect, it, vi } from "vitest";
import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidateTag } from "next/cache";

import { generateSlug } from "@/lib/slug-generator";
import {
  NotFoundError,
  ServiceSlugAlreadyExistsError,
} from "@/shared/errors";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import prisma from "@/shared/db/prisma";
import { createService } from "@/features/service/server/use-cases/create-service";
import { deleteService } from "@/features/service/server/use-cases/delete-service";
import { updateService } from "@/features/service/server/use-cases/update-service";
import { getServices } from "@/features/service/server/queries/get-services";
import { getServicesAdmin } from "@/features/service/server/queries/get-services-admin";

const revalidateTagMock = vi.mocked(revalidateTag);
const reportUnexpectedErrorMock = vi.mocked(reportUnexpectedError);
const uploadDirectory = process.env.STORAGE_LOCAL_DIRECTORY!;

async function createStoredFile(key: string, contents = "image contents") {
  await writeFile(path.join(uploadDirectory, key), contents);
}

function serviceInput(
  overrides: Partial<{
    title: string;
    description: string;
    imageKey: string;
  }> = {},
) {
  return {
    title: "خدمت تست",
    description: "توضیحات خدمت",
    imageKey: "service.png",
    ...overrides,
  };
}

describe("service persistence and image lifecycle", () => {
  beforeEach(() => {
    revalidateTagMock.mockClear();
    reportUnexpectedErrorMock.mockClear();
  });

  it("creates a service with its generated slug and submitted fields", async () => {
    await createStoredFile("service.png");

    const service = await createService(
      serviceInput({ title: "طراحی شبکه سازمانی" }),
    );

    expect(service).toMatchObject({
      title: "طراحی شبکه سازمانی",
      slug: generateSlug("طراحی شبکه سازمانی"),
      description: "توضیحات خدمت",
      imageKey: "service.png",
    });
    await expect(
      prisma.service.findUnique({ where: { id: service.id } }),
    ).resolves.toMatchObject({ id: service.id });
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "services",
      "max",
    );
  });

  it("rejects a duplicate generated slug without creating another service", async () => {
    await createService(
      serviceInput({
        title: "Duplicated Service",
        imageKey: "first.png",
      }),
    );
    revalidateTagMock.mockClear();

    await expect(
      createService(
        serviceInput({
          title: "Duplicated Service",
          imageKey: "second.png",
        }),
      ),
    ).rejects.toBeInstanceOf(ServiceSlugAlreadyExistsError);
    await expect(prisma.service.count()).resolves.toBe(1);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("returns NotFoundError when updating a missing service", async () => {
    await expect(
      updateService({
        id: "cmissingservice0000000000000",
        ...serviceInput(),
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("updates a service while retaining its own slug and image", async () => {
    await createStoredFile("same-image.png");
    const service = await createService(
      serviceInput({
        title: "Stable Service",
        imageKey: "same-image.png",
      }),
    );
    revalidateTagMock.mockClear();

    const updated = await updateService({
      id: service.id,
      ...serviceInput({
        title: "Stable Service",
        description: "توضیحات جدید",
        imageKey: "same-image.png",
      }),
    });

    expect(updated).toMatchObject({
      id: service.id,
      slug: service.slug,
      description: "توضیحات جدید",
      imageKey: "same-image.png",
    });
    await expect(
      access(path.join(uploadDirectory, "same-image.png")),
    ).resolves.toBeUndefined();
    expect(reportUnexpectedErrorMock).not.toHaveBeenCalled();
  });

  it("rejects updating a service to another service's slug", async () => {
    const first = await createService(
      serviceInput({ title: "First Service", imageKey: "first.png" }),
    );
    const second = await createService(
      serviceInput({ title: "Second Service", imageKey: "second.png" }),
    );
    revalidateTagMock.mockClear();

    await expect(
      updateService({
        id: second.id,
        ...serviceInput({
          title: first.title,
          imageKey: second.imageKey,
        }),
      }),
    ).rejects.toBeInstanceOf(ServiceSlugAlreadyExistsError);
    await expect(
      prisma.service.findUnique({ where: { id: second.id } }),
    ).resolves.toMatchObject({
      title: "Second Service",
      slug: second.slug,
    });
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("replaces an image and removes the previous file", async () => {
    await createStoredFile("old-service.png");
    await createStoredFile("new-service.png");
    const service = await createService(
      serviceInput({ imageKey: "old-service.png" }),
    );
    revalidateTagMock.mockClear();

    const updated = await updateService({
      id: service.id,
      ...serviceInput({ imageKey: "new-service.png" }),
    });

    expect(updated.imageKey).toBe("new-service.png");
    await expect(
      access(path.join(uploadDirectory, "old-service.png")),
    ).rejects.toMatchObject({ code: "ENOENT" });
    await expect(
      access(path.join(uploadDirectory, "new-service.png")),
    ).resolves.toBeUndefined();
    expect(reportUnexpectedErrorMock).not.toHaveBeenCalled();
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "services",
      "max",
    );
  });

  it("deletes both the service row and its image", async () => {
    await createStoredFile("delete-service.png");
    const service = await createService(
      serviceInput({ imageKey: "delete-service.png" }),
    );
    revalidateTagMock.mockClear();

    await expect(deleteService({ id: service.id })).resolves.toEqual({
      id: service.id,
    });
    await expect(
      prisma.service.findUnique({ where: { id: service.id } }),
    ).resolves.toBeNull();
    await expect(
      access(path.join(uploadDirectory, "delete-service.png")),
    ).rejects.toMatchObject({ code: "ENOENT" });
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "services",
      "max",
    );
  });

  it("returns NotFoundError when deleting a missing service", async () => {
    await expect(
      deleteService({ id: "cmissingservice0000000000000" }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("successfully deletes a row when its image is already missing", async () => {
    const service = await createService(
      serviceInput({ imageKey: "already-missing.png" }),
    );
    revalidateTagMock.mockClear();

    await expect(deleteService({ id: service.id })).resolves.toEqual({
      id: service.id,
    });
    await expect(prisma.service.count()).resolves.toBe(0);
    expect(reportUnexpectedErrorMock).not.toHaveBeenCalled();
  });

  it("keeps a committed update successful and reports image cleanup failure", async () => {
    await mkdir(path.join(uploadDirectory, "old-service-directory"));
    await createStoredFile("replacement.png");
    const service = await createService(
      serviceInput({ imageKey: "old-service-directory" }),
    );
    revalidateTagMock.mockClear();

    const updated = await updateService({
      id: service.id,
      ...serviceInput({
        description: "توضیحات ذخیره‌شده",
        imageKey: "replacement.png",
      }),
    });

    expect(updated).toMatchObject({
      id: service.id,
      description: "توضیحات ذخیره‌شده",
      imageKey: "replacement.png",
    });
    await expect(
      prisma.service.findUnique({ where: { id: service.id } }),
    ).resolves.toMatchObject({
      description: "توضیحات ذخیره‌شده",
      imageKey: "replacement.png",
    });
    expect(reportUnexpectedErrorMock).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ code: "STORAGE_ERROR" }),
    );
    await expect(
      access(path.join(uploadDirectory, "old-service-directory")),
    ).resolves.toBeUndefined();
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "services",
      "max",
    );
  });

  it("keeps a committed delete successful and reports image cleanup failure", async () => {
    await mkdir(path.join(uploadDirectory, "delete-service-directory"));
    const service = await createService(
      serviceInput({ imageKey: "delete-service-directory" }),
    );
    revalidateTagMock.mockClear();

    await expect(deleteService({ id: service.id })).resolves.toEqual({
      id: service.id,
    });
    await expect(
      prisma.service.findUnique({ where: { id: service.id } }),
    ).resolves.toBeNull();
    expect(reportUnexpectedErrorMock).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ code: "STORAGE_ERROR" }),
    );
    await expect(
      access(path.join(uploadDirectory, "delete-service-directory")),
    ).resolves.toBeUndefined();
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "services",
      "max",
    );
  });

  it("orders service queries newest first and maps public image URLs", async () => {
    const older = await prisma.service.create({
      data: {
        ...serviceInput({
          title: "Older Service",
          imageKey: "older.png",
        }),
        slug: "older-service",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    });
    const newer = await prisma.service.create({
      data: {
        ...serviceInput({
          title: "Newer Service",
          imageKey: "newer.png",
        }),
        slug: "newer-service",
        createdAt: new Date("2026-02-01T00:00:00.000Z"),
      },
    });

    const publicServices = await getServices();
    const adminServicePage = await getServicesAdmin({
      page: 1,
      pageSize: 10,
    });
    const adminServices = adminServicePage.items;

    expect(publicServices.map((service) => service.id)).toEqual([
      newer.id,
      older.id,
    ]);
    expect(publicServices).toEqual([
      expect.objectContaining({
        id: newer.id,
        imageUrl: "/test-uploads/newer.png",
      }),
      expect.objectContaining({
        id: older.id,
        imageUrl: "/test-uploads/older.png",
      }),
    ]);
    expect(adminServices.map((service) => service.id)).toEqual([
      newer.id,
      older.id,
    ]);
    expect(adminServices[0]).toMatchObject({
      id: newer.id,
      imageUrl: "/test-uploads/newer.png",
    });
  });
});
