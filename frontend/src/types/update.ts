export interface UpdateImage {
  image_id: string;
  update_id: string;
  filename: string;
  file_path: string;
    original_filename: string | null;
    file_size: number | null;
    mime_type: string | null;
  display_order: number;
  uploaded_at: string;
}

export interface Update {
  update_id: string;
  fundraiser_id: string;
  title: string;
  content: string;
  created_at: string;
  fundraiser_title?: string;
  organizer_name?: string;
  images?: UpdateImage[];
}

export interface UpdatesResponse {
  updates: Update[];
  count: number;
  status: string;
}

export interface UpdateResponse {
  update: Update;
  status: string;
  message?: string;
}

export interface UpdateImagesResponse {
  images: UpdateImage[];
  update_id: string;
  count: number;
  status: string;
}
