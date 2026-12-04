import React, { useState, useRef } from "react";

import { useDispatch } from "react-redux";
import { useHistory } from "react-router-dom";

import FileBase from "../../../../Shared/FileBase64/fileBase64";

import "./shareModal.css";
import { createPost } from "../../../../../actions/posts";
import PreviewImage from "../../../../Shared/PreviewImage/previewImage";
import {
  fileFormErrorMessages,
  formSuccessMessage,
} from "../../../../../utils/localization/constans";

const ShareModal = ({ isEditModal, setIsEditModal }) => {
  const user = JSON.parse(localStorage.getItem("profile"));

  const dispatch = useDispatch();
  const history = useHistory();

  // base64 of the validated (and compressed) image, "" until a valid file is picked
  const [selectedFile, setSelectedFile] = useState("");
  // error code from FileBase64 ("incorrectType" | "fileSizeExeed" | "noFileSelected") or ""
  const [fileError, setFileError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  // bumping the key remounts the file input, so it no longer shows the old file name
  const [fileInputKey, setFileInputKey] = useState(0);

  const title = useRef("");
  const message = useRef("");
  const tags = useRef("");

  let clearForm = (e) => {
    title.current.value = "";
    message.current.value = "";
    tags.current.value = "";
    setSelectedFile("");
    setFileError("");
    setFileInputKey((key) => key + 1);
  };

  const handleFileDone = ({ base64 }) => {
    setFileError("");
    setSelectedFile(base64);
  };

  const handleFileError = (errorCode) => {
    setSelectedFile("");
    setFileError(errorCode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile || fileError || isSubmitting) return;

    let postFormData = {
      title: title.current.value,
      message: message.current.value,
      tags: tags.current.value,
      selectedFile: selectedFile,
    };
    setIsSubmitting(true);
    const isPosted = await dispatch(
      createPost({ ...postFormData, name: user?.name }, history)
    );
    setIsSubmitting(false);
    // Keep what the user typed if the post failed, so they can retry
    if (isPosted) clearForm();
  };

  const handlePostShareModalClose = () => {
    setIsEditModal(!isEditModal);
  };

  return (
    <>
      <div
        className="modal fade"
        id="createModal"
        tabIndex="-1"
        aria-labelledby="staticBackdropLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="createModal">
                Share your Post
              </h2>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
                onClick={handlePostShareModalClose}
              ></button>
            </div>
            <div className="modal-body">
              <form>
                <div className="mb-1">
                  <label htmlFor="tittle" className="col-form-label">
                    Tittle
                  </label>
                  <input
                    ref={title}
                    type="text"
                    className="form-control form-control-sm"
                    id="tittle"
                  />
                </div>

                <div className="mb-1">
                  <label htmlFor="tags" className="col-form-label">
                    Hastags
                  </label>
                  <input
                    ref={tags}
                    type="text"
                    className="form-control form-control-sm"
                    id="tags"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="message" className="col-form-label">
                    Caption
                  </label>
                  <textarea
                    ref={message}
                    className="form-control form-control-sm text-area"
                    id="message"
                  ></textarea>
                </div>
                {!isEditModal ? (
                  <div className="fileBase">
                    <FileBase
                      key={fileInputKey}
                      multiple={false}
                      onDone={handleFileDone}
                      onError={handleFileError}
                    />
                    {selectedFile ? (
                      <>
                        <p className="formInfo mt-1 mb-1">
                          {formSuccessMessage.correctImage}
                        </p>
                        <PreviewImage selectedFile={selectedFile} />
                      </>
                    ) : (
                      !fileError && (
                        <p className="formInfo mt-1">
                          {formSuccessMessage.maximumSize}
                        </p>
                      )
                    )}
                    {fileError && (
                      <p className="formError mt-1" role="alert">
                        {fileFormErrorMessages[fileError]}
                      </p>
                    )}
                  </div>
                ) : null}
              </form>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                data-bs-dismiss="modal"
                onClick={(e) => clearForm(e)}
              >
                Cancel
              </button>
              <button
                disabled={!selectedFile || fileError !== "" || isSubmitting}
                type="button"
                className="btn btn-outline-success btn-sm"
                onClick={handleSubmit}
                data-bs-dismiss="modal"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ShareModal;
