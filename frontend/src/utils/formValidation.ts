import type { FormData, FormErrors } from '../types/formData';

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ID Number validation (YYYY-NNNN format)
const idNumberRegex = /^\d{4}-\d{4}$/;

// Phone number validation (Philippine format)
const phoneRegex = /^(\+639|09)\d{9}$/;

export const validateStep1 = (formData: FormData): FormErrors => {
  const errors: FormErrors = {};

  // First Name
  if (!formData.firstName.trim()) {
    errors.firstName = 'First name is required';
  } else if (formData.firstName.trim().length < 2) {
    errors.firstName = 'First name must be at least 2 characters';
  }

  // Last Name
  if (!formData.lastName.trim()) {
    errors.lastName = 'Last name is required';
  } else if (formData.lastName.trim().length < 2) {
    errors.lastName = 'Last name must be at least 2 characters';
  }

  // Organization is optional - no validation needed

  // ID Number
  if (!formData.idNumber.trim()) {
    errors.idNumber = 'ID number is required';
  } else if (!idNumberRegex.test(formData.idNumber)) {
    errors.idNumber = 'ID number must be in format YYYY-NNNN';
  }

  // Program
  if (!formData.program.trim()) {
    errors.program = 'Program is required';
  }

  // Year Graduated
  if (!formData.yearGraduated.trim()) {
    errors.yearGraduated = 'Year graduated is required';
  } else {
    const year = parseInt(formData.yearGraduated);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1900 || year > currentYear) {
      errors.yearGraduated = `Year must be between 1900 and ${currentYear}`;
    }
  }

  // Email
  if (!formData.email.trim()) {
    errors.email = 'Email is required';
  } else if (!emailRegex.test(formData.email)) {
    errors.email = 'Please enter a valid email address';
  }

  // Contact Number
  if (!formData.contactNo.trim()) {
    errors.contactNo = 'Contact number is required';
  } else if (!phoneRegex.test(formData.contactNo)) {
    errors.contactNo = 'Contact number must be in format +639XXXXXXXXX or 09XXXXXXXXX';
  }

  return errors;
};

export const validateStep2 = (formData: FormData): FormErrors => {
  const errors: FormErrors = {};

  // Fundraiser Title
  if (!formData.fundraiserTitle.trim()) {
    errors.fundraiserTitle = 'Fundraiser title is required';
  } else if (formData.fundraiserTitle.trim().length < 5) {
    errors.fundraiserTitle = 'Title must be at least 5 characters';
  }

  // Fundraiser Type
  if (!formData.fundraiserType) {
    errors.fundraiserType = 'Please select a fundraiser type';
  }

  // Target Amount (if goal-based)
  if (formData.fundraiserType === 'goal') {
    if (!formData.targetAmount.trim()) {
      errors.targetAmount = 'Target amount is required for goal-based fundraisers';
    } else {
      const amount = parseFloat(formData.targetAmount);
      if (isNaN(amount) || amount <= 0) {
        errors.targetAmount = 'Please enter a valid amount greater than 0';
      } else if (amount > 99999999.99) {
        errors.targetAmount = 'Amount cannot exceed ₱99,999,999.99';
      }
    }
  }

  // Target Date (if duration-based)
  if (formData.fundraiserType === 'duration') {
    if (!formData.targetDate.trim()) {
      errors.targetDate = 'Target date is required for duration-based fundraisers';
    } else {
      const selectedDate = new Date(formData.targetDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate <= today) {
        errors.targetDate = 'Target date must be in the future';
      }
    }
  }

  // Description
  if (!formData.description.trim()) {
    errors.description = 'Description is required';
  } else if (formData.description.trim().length < 20) {
    errors.description = 'Description must be at least 20 characters';
  }

  return errors;
};

export const validateStep3 = (formData: FormData): FormErrors => {
  const errors: FormErrors = {};

  // Fundraiser Icon
  if (!formData.fundraiserIcon) {
    errors.fundraiserIcon = 'Please upload a fundraiser icon';
  } else {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(formData.fundraiserIcon.type)) {
      errors.fundraiserIcon = 'Icon must be a JPEG, PNG, or GIF image';
    }
    // Validate file size (max 5MB)
    if (formData.fundraiserIcon.size > 5 * 1024 * 1024) {
      errors.fundraiserIcon = 'Icon must be less than 5MB';
    }
  }

  // Image Album
  if (formData.imageAlbum.length === 0) {
    errors.imageAlbum = 'Please upload at least one image for the album';
  } else {
    // Validate each image
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    for (let i = 0; i < formData.imageAlbum.length; i++) {
      const file = formData.imageAlbum[i];
      if (!allowedTypes.includes(file.type)) {
        errors.imageAlbum = 'All images must be JPEG, PNG, or GIF format';
        break;
      }
      if (file.size > 5 * 1024 * 1024) {
        errors.imageAlbum = 'Each image must be less than 5MB';
        break;
      }
    }
    // Max 10 images
    if (formData.imageAlbum.length > 10) {
      errors.imageAlbum = 'Maximum 10 images allowed';
    }
  }

  return errors;
};
