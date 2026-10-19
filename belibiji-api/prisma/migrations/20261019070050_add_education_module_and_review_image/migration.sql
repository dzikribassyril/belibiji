-- CreateEnum
CREATE TYPE "ReferenceType" AS ENUM ('youtube', 'journal', 'website');

-- AlterTable
ALTER TABLE "product_reviews" ADD COLUMN     "image_url" TEXT;

-- CreateTable
CREATE TABLE "education_categories" (
    "category_id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "icon" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "education_categories_pkey" PRIMARY KEY ("category_id")
);

-- CreateTable
CREATE TABLE "education_articles" (
    "article_id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "read_time" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "published_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "views" INTEGER NOT NULL DEFAULT 0,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "tags" TEXT[],
    "key_points" TEXT[],
    "category_id" TEXT NOT NULL,
    "author_name" TEXT NOT NULL,
    "author_role" TEXT NOT NULL,
    "author_avatar" TEXT NOT NULL,
    "user_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "education_articles_pkey" PRIMARY KEY ("article_id")
);

-- CreateTable
CREATE TABLE "article_growth_parameters" (
    "parameter_id" TEXT NOT NULL,
    "article_id" TEXT NOT NULL,
    "seed_type" TEXT NOT NULL,
    "temperature" TEXT NOT NULL,
    "soil_moisture" TEXT NOT NULL,
    "soil_type" TEXT NOT NULL,
    "ph_level" TEXT NOT NULL,
    "sunlight" TEXT NOT NULL,
    "germination_days" TEXT NOT NULL,
    "planting_depth" TEXT NOT NULL,
    "watering_frequency" TEXT NOT NULL,

    CONSTRAINT "article_growth_parameters_pkey" PRIMARY KEY ("parameter_id")
);

-- CreateTable
CREATE TABLE "article_steps" (
    "step_id" TEXT NOT NULL,
    "article_id" TEXT NOT NULL,
    "step_number" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "article_steps_pkey" PRIMARY KEY ("step_id")
);

-- CreateTable
CREATE TABLE "article_references" (
    "reference_id" TEXT NOT NULL,
    "article_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "type" "ReferenceType" NOT NULL DEFAULT 'website',
    "url" TEXT NOT NULL,

    CONSTRAINT "article_references_pkey" PRIMARY KEY ("reference_id")
);

-- CreateTable
CREATE TABLE "quick_seed_guides" (
    "guide_id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "latin_name" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "temperature" TEXT NOT NULL,
    "moisture" TEXT NOT NULL,
    "ph" TEXT NOT NULL,
    "sunlight" TEXT NOT NULL,
    "depth" TEXT NOT NULL,
    "germination" TEXT NOT NULL,
    "soil_desc" TEXT NOT NULL,
    "key_tip" TEXT NOT NULL,
    "article_id" TEXT,
    "variety_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quick_seed_guides_pkey" PRIMARY KEY ("guide_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "education_categories_slug_key" ON "education_categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "education_articles_slug_key" ON "education_articles"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "article_growth_parameters_article_id_key" ON "article_growth_parameters"("article_id");

-- CreateIndex
CREATE UNIQUE INDEX "article_steps_article_id_step_number_key" ON "article_steps"("article_id", "step_number");

-- CreateIndex
CREATE UNIQUE INDEX "quick_seed_guides_slug_key" ON "quick_seed_guides"("slug");

-- AddForeignKey
ALTER TABLE "education_articles" ADD CONSTRAINT "education_articles_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "education_categories"("category_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "education_articles" ADD CONSTRAINT "education_articles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_growth_parameters" ADD CONSTRAINT "article_growth_parameters_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "education_articles"("article_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_steps" ADD CONSTRAINT "article_steps_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "education_articles"("article_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_references" ADD CONSTRAINT "article_references_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "education_articles"("article_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quick_seed_guides" ADD CONSTRAINT "quick_seed_guides_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "education_articles"("article_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quick_seed_guides" ADD CONSTRAINT "quick_seed_guides_variety_id_fkey" FOREIGN KEY ("variety_id") REFERENCES "seed_varieties"("variety_id") ON DELETE SET NULL ON UPDATE CASCADE;
